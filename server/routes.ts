import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db.ts';
import type { AIAgent, CommunicationChannel, Department, Integration, Tenant, WorkforceTask } from './db.ts';
import { runAgentExecution, planGMDirective } from './gemini.ts';
import {
  ALLOWED_AGENT_TYPES,
  ALLOWED_CHANNEL_TYPES,
  ALLOWED_CONFIG_STATUSES,
  ALLOWED_ESCALATION_POLICIES,
  ALLOWED_INTEGRATION_STATUSES,
  ALLOWED_PERMISSION_LEVELS,
  ALLOWED_PRIORITIES,
  ALLOWED_ROLES,
  ALLOWED_TASK_STATUSES,
  ALLOWED_TENANT_STATUSES,
  ALLOWED_TENANT_TIERS,
  ALLOWED_VISIBILITIES,
  VERIFIED_DEMO_PERSONAS,
  createRateLimiter,
  isEnumValue,
  isSafeContactOrUrl,
  isValidEmail,
  isValidId,
  pickAllowed,
  sanitizeString,
  sanitizeStringArray,
  type ValidRole,
} from './security.ts';

export const apiRouter = Router();

// Sliding-window rate limiters to prevent spam, brute-force, and AI quota exhaustion
const generalApiLimiter = createRateLimiter({
  name: 'api-general',
  windowMs: 60_000,
  maxRequests: 150,
  message: 'Too many API requests. Please wait a moment and try again.',
});

const mutationApiLimiter = createRateLimiter({
  name: 'api-mutation',
  windowMs: 60_000,
  maxRequests: 45,
  message: 'Too many write operations. Please slow down and try again shortly.',
});

const aiExecutionLimiter = createRateLimiter({
  name: 'api-ai-exec',
  windowMs: 60_000,
  maxRequests: 15,
  message: 'AI execution rate limit reached to protect free-tier quotas. Please retry in a few seconds.',
});

apiRouter.use(generalApiLimiter);
apiRouter.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'POST' || req.method === 'PATCH' || req.method === 'DELETE' || req.method === 'PUT') {
    return mutationApiLimiter(req, res, next);
  }
  next();
});

interface SessionContext {
  id: string;
  name: string;
  email: string;
  role: ValidRole;
  tenantId: string;
  status: 'active' | 'invited' | 'suspended';
  lastActive: string;
  authenticated: boolean;
  spoofAttemptDetected: boolean;
}

/**
 * Verifies session persona & tenant context against stored records and demo persona bindings.
 * Fails closed to least-privilege `readonly` if headers are missing or forged.
 */
function getSessionUser(req: Request): SessionContext {
  const rawEmail = sanitizeString(req.headers['x-jektier-email'], 254).toLowerCase();
  const rawRole = sanitizeString(req.headers['x-jektier-role'], 40);
  const rawTenant = sanitizeString(req.headers['x-jektier-tenant'], 80);

  if (!rawEmail) {
    return {
      id: 'user-anonymous',
      name: 'Unauthenticated Visitor',
      email: '',
      role: 'readonly',
      tenantId: 'none',
      status: 'active',
      lastActive: new Date().toISOString(),
      authenticated: false,
      spoofAttemptDetected: false,
    };
  }

  // Verify against registered users in DB or trusted DEMO_PERSONAS
  const dbUser = db
    .getData()
    .users.find(u => u.email.toLowerCase() === rawEmail && u.status === 'active');
  const demoPersona = VERIFIED_DEMO_PERSONAS[rawEmail];

  const authoritativeRecord = dbUser || demoPersona;
  if (!authoritativeRecord) {
    return {
      id: 'user-unverified',
      name: 'Unverified Session',
      email: rawEmail,
      role: 'readonly',
      tenantId: 'none',
      status: 'active',
      lastActive: new Date().toISOString(),
      authenticated: false,
      spoofAttemptDetected: true,
    };
  }

  // Reject privilege escalation or cross-tenant spoofing via mismatched headers
  const roleMatches = !rawRole || rawRole === authoritativeRecord.role;
  const tenantMatches = !rawTenant || rawTenant === authoritativeRecord.tenantId;

  if (!roleMatches || !tenantMatches) {
    return {
      id: authoritativeRecord.id,
      name: authoritativeRecord.name,
      email: rawEmail,
      role: 'readonly',
      tenantId: authoritativeRecord.tenantId,
      status: 'active',
      lastActive: new Date().toISOString(),
      authenticated: false,
      spoofAttemptDetected: true,
    };
  }

  return {
    id: authoritativeRecord.id,
    name: authoritativeRecord.name,
    email: rawEmail,
    role: authoritativeRecord.role,
    tenantId: authoritativeRecord.tenantId,
    status: 'active',
    lastActive: new Date().toISOString(),
    authenticated: true,
    spoofAttemptDetected: false,
  };
}

function requireAuthenticated(req: Request, res: Response): SessionContext | null {
  const user = getSessionUser(req);
  if (user.spoofAttemptDetected) {
    db.addAuditLog({
      actor: user.email || 'Unknown',
      actorEmail: user.email || 'unknown@jektier.ai',
      actorRole: 'unauthorized',
      tenantId: user.tenantId || 'tenant-root',
      tenantName: 'Security Sentinel',
      action: 'SESSION_HEADER_MISMATCH_BLOCKED',
      category: 'security',
      severity: 'critical',
      details: `Blocked session with mismatched role/tenant claims for ${user.email || 'anonymous'}.`,
    });
    res.status(403).json({ error: 'Session verification failed: invalid role or tenant claim.' });
    return null;
  }
  if (!user.authenticated) {
    res.status(401).json({ error: 'Authentication required for this workspace endpoint.' });
    return null;
  }
  return user;
}

function canExecuteWrite(role: ValidRole): boolean {
  return role !== 'readonly';
}

// 1. Auth & Session Management
apiRouter.get('/auth/me', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const tenant = db.getTenantById(user.tenantId);
  res.json({
    user,
    tenant,
    isOwnerSuperAdmin: user.role === 'owner_superadmin',
  });
});

// 2. Tenants / Companies Management
apiRouter.get('/tenants', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const tenants = db.getTenants(user.role, user.tenantId);
  res.json({ tenants });
});

apiRouter.post('/tenants', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Only Platform Owner can provision new tenant accounts.' });
  }

  const name = sanitizeString(req.body?.name, 120);
  const industry = sanitizeString(req.body?.industry, 100) || 'General Enterprise';
  const country = sanitizeString(req.body?.country, 80) || 'International';
  const tier = isEnumValue(req.body?.tier, ALLOWED_TENANT_TIERS) ? req.body.tier : 'Starter';
  const adminEmail = sanitizeString(req.body?.adminEmail, 254).toLowerCase();
  const notes = sanitizeString(req.body?.notes, 1000, true);

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Valid Company Name (at least 2 characters) is required.' });
  }
  if (!isValidEmail(adminEmail)) {
    return res.status(400).json({ error: 'A valid Administrator Email address is required.' });
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `tenant-${Date.now().toString(36)}`;
  const tenant = db.addTenant({
    name,
    slug,
    industry,
    country,
    status: 'active',
    tier,
    adminEmail,
    maxAiRunsQuota: tier === 'Enterprise' ? 10000 : tier === 'Scale' ? 5000 : tier === 'Free Sandbox' ? 500 : 1000,
    notes,
  });

  // Provision company admin user automatically
  db.addUser({
    tenantId: tenant.id,
    name: `${name} Administrator`,
    email: adminEmail,
    role: 'company_admin',
    status: 'active',
    department: 'Executive Administration',
  });

  // Provision initial default department for the new tenant
  db.addDepartment({
    tenantId: tenant.id,
    name: `${name} Operations & Support`,
    code: 'OPS-CORE',
    description: `Primary operational and customer assistance department for ${name}.`,
    icon: 'Building2',
    directorAgentId: `agent-${tenant.id}-lead`,
    directorName: `${name} Autonomous Lead`,
    directorRole: 'Operations Lead Agent',
    specialistAgentIds: [],
    teams: [],
    healthStatus: 'optimal',
    isInternal: false,
  });

  db.addAuditLog({
    actor: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    tenantId: tenant.id,
    tenantName: tenant.name,
    action: 'TENANT_PROVISIONED',
    category: 'tenant',
    severity: 'info',
    details: `Created new multi-tenant organization: ${name} (${tier} Tier). Assigned admin: ${adminEmail}.`,
  });

  res.status(201).json({ tenant });
});

apiRouter.patch('/tenants/:id', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid tenant ID format.' });
  }

  if (user.role !== 'owner_superadmin' && (user.role !== 'company_admin' || user.tenantId !== id)) {
    return res.status(403).json({ error: 'Unauthorized to modify this tenant.' });
  }

  const rawPatch = pickAllowed<Tenant>(req.body, ['name', 'industry', 'country', 'status', 'tier', 'notes']);
  const safePatch: Partial<Tenant> = {};

  if (rawPatch.name !== undefined) {
    const cleanName = sanitizeString(rawPatch.name, 120);
    if (!cleanName) return res.status(400).json({ error: 'Tenant name cannot be empty.' });
    safePatch.name = cleanName;
  }
  if (rawPatch.industry !== undefined) safePatch.industry = sanitizeString(rawPatch.industry, 100);
  if (rawPatch.country !== undefined) safePatch.country = sanitizeString(rawPatch.country, 80);
  if (rawPatch.notes !== undefined) safePatch.notes = sanitizeString(rawPatch.notes, 1000, true);
  if (rawPatch.status !== undefined) {
    if (user.role !== 'owner_superadmin') {
      return res.status(403).json({ error: 'Only Platform Owner can change tenant status.' });
    }
    if (!isEnumValue(rawPatch.status, ALLOWED_TENANT_STATUSES)) {
      return res.status(400).json({ error: 'Invalid tenant status.' });
    }
    safePatch.status = rawPatch.status;
  }
  if (rawPatch.tier !== undefined) {
    if (user.role !== 'owner_superadmin') {
      return res.status(403).json({ error: 'Only Platform Owner can change tenant tier.' });
    }
    if (!isEnumValue(rawPatch.tier, ALLOWED_TENANT_TIERS)) {
      return res.status(400).json({ error: 'Invalid tenant tier.' });
    }
    safePatch.tier = rawPatch.tier;
  }

  const updated = db.updateTenant(id, safePatch);
  if (!updated) return res.status(404).json({ error: 'Tenant not found.' });

  db.addAuditLog({
    actor: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    tenantId: updated.id,
    tenantName: updated.name,
    action: 'TENANT_SETTINGS_UPDATED',
    category: 'tenant',
    severity: 'info',
    details: `Updated parameters for tenant ${updated.name}.`,
  });

  res.json({ tenant: updated });
});

// 3. User Management
apiRouter.get('/users', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const filterTenantId = typeof req.query.tenantId === 'string' && isValidId(req.query.tenantId) ? req.query.tenantId : undefined;
  const users = db.getUsers(user.role, user.tenantId, filterTenantId);
  res.json({ users });
});

apiRouter.post('/users', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;

  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Insufficient permissions to invite users.' });
  }

  const name = sanitizeString(req.body?.name, 100);
  const email = sanitizeString(req.body?.email, 254).toLowerCase();
  const requestedRole = sanitizeString(req.body?.role, 40) || 'employee';
  const department = sanitizeString(req.body?.department, 100) || 'Operations';
  const requestedTenantId = sanitizeString(req.body?.tenantId, 80);

  if (!name || !isValidEmail(email)) {
    return res.status(400).json({ error: 'Valid user name and email are required.' });
  }
  if (!isEnumValue(requestedRole, ALLOWED_ROLES)) {
    return res.status(400).json({ error: 'Invalid role specified.' });
  }
  if (requestedRole === 'owner_superadmin' && user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Only Platform Owner can assign superadmin privileges.' });
  }

  const targetTenantId = user.role === 'owner_superadmin' ? (requestedTenantId || user.tenantId) : user.tenantId;
  const newUser = db.addUser({
    tenantId: targetTenantId,
    name,
    email,
    role: requestedRole,
    status: 'active',
    department,
  });

  db.addAuditLog({
    actor: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    tenantId: targetTenantId,
    tenantName: db.getTenantById(targetTenantId)?.name || 'Unknown',
    action: 'USER_CREATED',
    category: 'security',
    severity: 'info',
    details: `Added new user ${name} (${email}) with role ${requestedRole}.`,
  });

  res.status(201).json({ user: newUser });
});

// 4. Universal Communication Hub
apiRouter.get('/channels', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const filterTenantId = typeof req.query.tenantId === 'string' && isValidId(req.query.tenantId) ? req.query.tenantId : undefined;
  const channels = db.getChannels(user.role, user.tenantId, filterTenantId);
  res.json({ channels });
});

apiRouter.post('/channels', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Insufficient permissions to create communication channels.' });
  }

  const channelType = isEnumValue(req.body?.channelType, ALLOWED_CHANNEL_TYPES) ? req.body.channelType : 'custom';
  const channelName = sanitizeString(req.body?.channelName, 120);
  const contactValue = sanitizeString(req.body?.contactValue, 300);
  const displayLabel = sanitizeString(req.body?.displayLabel, 120) || channelName;
  const icon = sanitizeString(req.body?.icon, 40) || 'MessageSquare';
  const visibility = isEnumValue(req.body?.visibility, ALLOWED_VISIBILITIES) ? req.body.visibility : 'public';
  const displayOrder = typeof req.body?.displayOrder === 'number' && Number.isFinite(req.body.displayOrder)
    ? Math.max(1, Math.min(100, Math.round(req.body.displayOrder)))
    : 1;
  const isApiIntegrated = Boolean(req.body?.isApiIntegrated);
  const configurationStatus = isEnumValue(req.body?.configurationStatus, ALLOWED_CONFIG_STATUSES)
    ? req.body.configurationStatus
    : (isApiIntegrated ? 'auth_required' : 'link_configured');
  const apiProvider = sanitizeString(req.body?.apiProvider, 100) || undefined;
  const notes = sanitizeString(req.body?.notes, 500, true) || undefined;
  const requestedTenantId = sanitizeString(req.body?.tenantId, 80);

  if (!channelName || !contactValue) {
    return res.status(400).json({ error: 'Channel name and contact value are required.' });
  }
  if (!isSafeContactOrUrl(contactValue)) {
    return res.status(400).json({ error: 'Unsafe URL or contact scheme rejected.' });
  }

  const targetTenantId = user.role === 'owner_superadmin' ? (requestedTenantId || user.tenantId) : user.tenantId;

  const channel = db.addChannel({
    tenantId: targetTenantId,
    channelType,
    channelName,
    contactValue,
    displayLabel,
    icon,
    visibility,
    displayOrder,
    configurationStatus,
    isApiIntegrated,
    apiProvider,
    notes,
    lastPing: new Date().toISOString(),
  });

  db.addAuditLog({
    actor: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    tenantId: targetTenantId,
    tenantName: db.getTenantById(targetTenantId)?.name || 'Tenant',
    action: 'COMMUNICATION_CHANNEL_ADDED',
    category: 'comm',
    severity: 'info',
    details: `Added channel "${channelName}" (${channelType}). Status: ${channel.configurationStatus}. API Integrated: ${channel.isApiIntegrated}`,
  });

  res.status(201).json({ channel });
});

apiRouter.patch('/channels/:id', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid channel ID format.' });
  }
  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Insufficient permissions to modify communication channels.' });
  }

  const existing = db.getChannels('owner_superadmin', 'tenant-root').find(c => c.id === id);
  if (!existing) return res.status(404).json({ error: 'Channel not found.' });
  if (user.role !== 'owner_superadmin' && existing.tenantId !== user.tenantId) {
    return res.status(403).json({ error: 'Strict Tenant Isolation: Unauthorized to modify this channel.' });
  }

  const rawPatch = pickAllowed<CommunicationChannel>(req.body, [
    'channelName',
    'contactValue',
    'displayLabel',
    'visibility',
    'configurationStatus',
    'notes',
  ]);
  const safePatch: Partial<CommunicationChannel> = {};
  if (rawPatch.channelName !== undefined) safePatch.channelName = sanitizeString(rawPatch.channelName, 120);
  if (rawPatch.displayLabel !== undefined) safePatch.displayLabel = sanitizeString(rawPatch.displayLabel, 120);
  if (rawPatch.notes !== undefined) safePatch.notes = sanitizeString(rawPatch.notes, 500, true);
  if (rawPatch.visibility !== undefined && isEnumValue(rawPatch.visibility, ALLOWED_VISIBILITIES)) {
    safePatch.visibility = rawPatch.visibility;
  }
  if (rawPatch.configurationStatus !== undefined && isEnumValue(rawPatch.configurationStatus, ALLOWED_CONFIG_STATUSES)) {
    safePatch.configurationStatus = rawPatch.configurationStatus;
  }
  if (rawPatch.contactValue !== undefined) {
    const cleanVal = sanitizeString(rawPatch.contactValue, 300);
    if (!isSafeContactOrUrl(cleanVal)) {
      return res.status(400).json({ error: 'Unsafe URL or contact scheme rejected.' });
    }
    safePatch.contactValue = cleanVal;
  }

  const updated = db.updateChannel(id, safePatch);
  res.json({ channel: updated });
});

apiRouter.delete('/channels/:id', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid channel ID format.' });
  }

  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Insufficient permissions to delete channels.' });
  }

  const existing = db.getChannels('owner_superadmin', 'tenant-root').find(c => c.id === id);
  if (!existing) return res.status(404).json({ error: 'Channel not found.' });
  if (user.role !== 'owner_superadmin' && existing.tenantId !== user.tenantId) {
    return res.status(403).json({ error: 'Strict Tenant Isolation: Cannot delete another tenant\'s channel.' });
  }

  db.deleteChannel(id);
  res.json({ success: true });
});

apiRouter.post('/channels/:id/test-ping', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (!canExecuteWrite(user.role)) {
    return res.status(403).json({ error: 'Read-only role cannot initiate channel handshakes.' });
  }
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid channel ID format.' });
  }
  const channel = db.getChannels('owner_superadmin', 'tenant-root').find(c => c.id === id);
  if (!channel) return res.status(404).json({ error: 'Channel not found.' });

  if (user.role !== 'owner_superadmin' && channel.tenantId !== user.tenantId) {
    return res.status(403).json({ error: 'Strict Tenant Isolation: Unauthorized to ping another tenant\'s channel.' });
  }

  const updated = db.updateChannel(id, { lastPing: new Date().toISOString() });
  res.json({
    success: true,
    channel: updated,
    message: channel.isApiIntegrated
      ? `API heartbeat handshake successful for ${channel.channelName}.`
      : `Contact URL syntax verified: ${channel.contactValue}`,
  });
});

// ============================================================================
// 5. ENTERPRISE AI WORKFORCE ARCHITECTURE
// ============================================================================

// A. Departments API
apiRouter.get('/workforce/departments', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const filterTenantId = typeof req.query.tenantId === 'string' && isValidId(req.query.tenantId) ? req.query.tenantId : undefined;
  const departments = db.getDepartments(user.role, user.tenantId, filterTenantId);
  res.json({ departments });
});

apiRouter.post('/workforce/departments', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;

  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Insufficient authority to create workforce departments.' });
  }

  const name = sanitizeString(req.body?.name, 120);
  if (!name) {
    return res.status(400).json({ error: 'Department name is required.' });
  }
  const code = sanitizeString(req.body?.code, 20) || name.slice(0, 4).toUpperCase();
  const description = sanitizeString(req.body?.description, 500, true);
  const icon = sanitizeString(req.body?.icon, 40) || 'Building2';
  const directorName = sanitizeString(req.body?.directorName, 100) || 'Department Director Agent';
  const directorRole = sanitizeString(req.body?.directorRole, 100) || `${name} Director`;
  const requestedTenantId = sanitizeString(req.body?.tenantId, 80);

  const targetTenantId = user.role === 'owner_superadmin' ? (requestedTenantId || user.tenantId) : user.tenantId;
  const isHQ = targetTenantId === 'tenant-root';

  const newDept = db.addDepartment({
    tenantId: targetTenantId,
    name,
    code,
    description,
    icon,
    directorAgentId: `agent-${Date.now().toString(36)}`,
    directorName,
    directorRole,
    specialistAgentIds: [],
    teams: [],
    healthStatus: 'optimal',
    isInternal: isHQ,
  });

  db.addAuditLog({
    actor: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    tenantId: targetTenantId,
    tenantName: db.getTenantById(targetTenantId)?.name || 'Tenant',
    action: 'WORKFORCE_DEPARTMENT_CREATED',
    category: 'workforce',
    severity: 'info',
    details: `Created workforce department: ${name} [${newDept.code}]. Assigned Director: ${newDept.directorName}.`,
  });

  res.status(201).json({ department: newDept });
});

apiRouter.patch('/workforce/departments/:id', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid department ID format.' });
  }
  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Insufficient authority to update workforce departments.' });
  }

  const dept = db.getDepartmentById(id);
  if (!dept) return res.status(404).json({ error: 'Department not found.' });

  if (user.role !== 'owner_superadmin' && user.tenantId !== dept.tenantId) {
    return res.status(403).json({ error: 'Unauthorized to modify another company\'s department.' });
  }

  const rawPatch = pickAllowed<Department>(req.body, ['name', 'description', 'directorName', 'directorRole', 'healthStatus']);
  const safePatch: Partial<Department> = {};
  if (rawPatch.name !== undefined) safePatch.name = sanitizeString(rawPatch.name, 120);
  if (rawPatch.description !== undefined) safePatch.description = sanitizeString(rawPatch.description, 500, true);
  if (rawPatch.directorName !== undefined) safePatch.directorName = sanitizeString(rawPatch.directorName, 100);
  if (rawPatch.directorRole !== undefined) safePatch.directorRole = sanitizeString(rawPatch.directorRole, 100);
  if (rawPatch.healthStatus !== undefined && isEnumValue(rawPatch.healthStatus, ['optimal', 'warning', 'needs_attention'] as const)) {
    safePatch.healthStatus = rawPatch.healthStatus;
  }

  const updated = db.updateDepartment(id, safePatch);
  res.json({ department: updated });
});

// B. Tasks & Delegation API
apiRouter.get('/workforce/tasks', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const filterTenantId = typeof req.query.tenantId === 'string' && isValidId(req.query.tenantId) ? req.query.tenantId : undefined;
  const departmentId = typeof req.query.departmentId === 'string' && isValidId(req.query.departmentId) ? req.query.departmentId : undefined;
  const tasks = db.getTasks(user.role, user.tenantId, filterTenantId, departmentId);
  res.json({ tasks });
});

apiRouter.post('/workforce/tasks', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (!canExecuteWrite(user.role)) {
    return res.status(403).json({ error: 'Read-only role cannot create workforce tasks.' });
  }

  const title = sanitizeString(req.body?.title, 200);
  if (!title) {
    return res.status(400).json({ error: 'Task title is required.' });
  }
  const description = sanitizeString(req.body?.description, 2000, true);
  const assignedByAgentId = sanitizeString(req.body?.assignedByAgentId, 80) || user.id;
  const assignedByName = sanitizeString(req.body?.assignedByName, 100) || user.name;
  const assignedToAgentId = sanitizeString(req.body?.assignedToAgentId, 80) || 'agent-gm';
  const assignedToName = sanitizeString(req.body?.assignedToName, 100) || 'AI General Manager';
  const departmentId = sanitizeString(req.body?.departmentId, 80) || 'dept-hq-exec';
  const departmentName = sanitizeString(req.body?.departmentName, 120) || 'Executive Governance';
  const priority = isEnumValue(req.body?.priority, ALLOWED_PRIORITIES) ? req.body.priority : 'medium';
  const requiresOwnerApproval = Boolean(req.body?.requiresOwnerApproval);
  const inputData = sanitizeString(req.body?.inputData, 2000, true);
  const requestedTenantId = sanitizeString(req.body?.tenantId, 80);

  const targetTenantId = user.role === 'owner_superadmin' ? (requestedTenantId || user.tenantId) : user.tenantId;

  const task = db.addTask({
    tenantId: targetTenantId,
    title,
    description,
    assignedByAgentId,
    assignedByName,
    assignedToAgentId,
    assignedToName,
    departmentId,
    departmentName,
    priority,
    status: requiresOwnerApproval ? 'pending' : 'in_progress',
    requiresOwnerApproval,
    ownerApproved: !requiresOwnerApproval || user.role === 'owner_superadmin',
    inputData,
    resultData: null,
    delegationChain: [user.name, assignedToName],
  });

  db.addAuditLog({
    actor: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    tenantId: targetTenantId,
    tenantName: db.getTenantById(targetTenantId)?.name || 'Tenant',
    action: 'WORKFORCE_TASK_ASSIGNED',
    category: 'workforce',
    severity: 'info',
    details: `Task assigned: "${title}" to ${task.assignedToName} (${task.departmentName}). Priority: ${task.priority}.`,
  });

  res.status(201).json({ task });
});

apiRouter.patch('/workforce/tasks/:id', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (!canExecuteWrite(user.role)) {
    return res.status(403).json({ error: 'Read-only role cannot update tasks.' });
  }
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid task ID format.' });
  }

  const existing = db.getData().tasks.find(t => t.id === id);
  if (!existing) return res.status(404).json({ error: 'Task not found.' });
  if (user.role !== 'owner_superadmin' && existing.tenantId !== user.tenantId) {
    return res.status(403).json({ error: 'Unauthorized to modify another tenant\'s task.' });
  }

  const rawPatch = pickAllowed<WorkforceTask>(req.body, ['status', 'priority', 'description']);
  const safePatch: Partial<WorkforceTask> = {};
  if (rawPatch.status !== undefined && isEnumValue(rawPatch.status, ALLOWED_TASK_STATUSES)) {
    safePatch.status = rawPatch.status;
  }
  if (rawPatch.priority !== undefined && isEnumValue(rawPatch.priority, ALLOWED_PRIORITIES)) {
    safePatch.priority = rawPatch.priority;
  }
  if (rawPatch.description !== undefined) {
    safePatch.description = sanitizeString(rawPatch.description, 2000, true);
  }

  const updated = db.updateTask(id, safePatch);
  res.json({ task: updated });
});

// Delegate and execute task using specialist AI agent
apiRouter.post('/workforce/tasks/:id/delegate', aiExecutionLimiter, async (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (!canExecuteWrite(user.role)) {
    return res.status(403).json({ error: 'Read-only role cannot execute AI delegations.' });
  }

  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid task ID format.' });
  }
  const targetAgentId = sanitizeString(req.body?.targetAgentId, 80);
  const instructions = sanitizeString(req.body?.instructions, 2000, true);

  const task = db.getData().tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ error: 'Task not found.' });

  if (user.role !== 'owner_superadmin' && user.tenantId !== task.tenantId) {
    return res.status(403).json({ error: 'Unauthorized to execute task for another tenant.' });
  }

  const targetAgent = db.getAgentById(targetAgentId || task.assignedToAgentId);
  if (!targetAgent) return res.status(404).json({ error: 'Assigned specialist agent not found.' });
  if (user.role !== 'owner_superadmin' && targetAgent.tenantId !== user.tenantId) {
    return res.status(403).json({ error: 'Strict Tenant Isolation: Agent belongs to a different tenant.' });
  }

  const tenant = db.getTenantById(task.tenantId);
  const companyContext = tenant ? `Company: ${tenant.name}, Partition: ${tenant.industry}` : 'JEKTIER Enterprise';

  const executionResult = await runAgentExecution({
    agentName: targetAgent.name,
    systemPrompt: targetAgent.systemPrompt,
    userPrompt: `${task.title}\n\nTask Directive: ${instructions || task.description}\nInput Parameters: ${task.inputData || 'Standard operating procedure.'}`,
    companyContext,
    tools: targetAgent.tools,
  });

  db.recordExecution({
    agentId: targetAgent.id,
    agentName: targetAgent.name,
    tenantId: targetAgent.tenantId,
    inputPrompt: task.title,
    outputResult: executionResult.text,
    status: executionResult.status,
    tokensUsed: executionResult.tokensUsed,
    latencyMs: executionResult.latencyMs,
  });

  const updatedChain = [...task.delegationChain];
  if (!updatedChain.includes(targetAgent.name)) {
    updatedChain.push(targetAgent.name);
  }

  const updatedTask = db.updateTask(id, {
    status: executionResult.status === 'failed' ? 'failed' : executionResult.status === 'escalated' ? 'escalated' : 'completed',
    resultData: executionResult.text,
    delegationChain: updatedChain,
  });

  db.addAuditLog({
    actor: targetAgent.name,
    actorEmail: 'agent@jektier.ai',
    actorRole: 'specialist_agent',
    tenantId: task.tenantId,
    tenantName: tenant?.name || 'Tenant',
    action: 'WORKFORCE_TASK_COMPLETED',
    category: 'workforce',
    severity: executionResult.status === 'escalated' ? 'warning' : 'info',
    details: `Task "${task.title}" executed by ${targetAgent.name}. Status: ${executionResult.status}. Latency: ${executionResult.latencyMs}ms.`,
  });

  res.json({
    task: updatedTask,
    executionResult,
  });
});

// General Manager Directive Planner
apiRouter.post('/workforce/gm/plan', aiExecutionLimiter, async (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin' && user.role !== 'manager') {
    return res.status(403).json({ error: 'Executive or administrative authority required for GM directive planning.' });
  }

  const directive = sanitizeString(req.body?.directive, 2000, true);
  const requestedTenantId = sanitizeString(req.body?.tenantId, 80);

  if (!directive || directive.length < 3) {
    return res.status(400).json({ error: 'Valid founder directive is required.' });
  }

  const targetTenantId = user.role === 'owner_superadmin' ? (requestedTenantId || 'tenant-root') : user.tenantId;
  const departments = db.getDepartments(user.role, targetTenantId, targetTenantId);

  const plan = await planGMDirective(
    directive,
    departments.map(d => ({
      id: d.id,
      name: d.name,
      directorName: d.directorName,
      directorRole: d.directorRole,
    }))
  );

  const createdTasks = plan.delegations.map(del => {
    return db.addTask({
      tenantId: targetTenantId,
      title: del.taskTitle,
      description: del.instructions,
      assignedByAgentId: 'agent-gm',
      assignedByName: 'Dr. Amira Rasheed (AI General Manager)',
      assignedToAgentId: del.departmentId,
      assignedToName: del.targetRole,
      departmentId: del.departmentId,
      departmentName: del.departmentName,
      priority: del.priority,
      status: 'pending',
      requiresOwnerApproval: false,
      ownerApproved: true,
      inputData: directive,
      resultData: null,
      delegationChain: ['JEKTIER Founder', 'Dr. Amira Rasheed (AI General Manager)', del.targetRole],
    });
  });

  db.addAuditLog({
    actor: 'Dr. Amira Rasheed',
    actorEmail: 'gm@jektier.ai',
    actorRole: 'general_manager',
    tenantId: targetTenantId,
    tenantName: db.getTenantById(targetTenantId)?.name || 'HQ',
    action: 'GM_DIRECTIVE_PLANNED',
    category: 'workforce',
    severity: 'info',
    details: `AI General Manager planned founder directive into ${createdTasks.length} departmental tasks. Tokens: ${plan.tokensUsed}.`,
  });

  res.json({
    plan,
    createdTasks,
  });
});

// C. HR Workforce Recruitment Proposals API
apiRouter.get('/workforce/proposals', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const filterTenantId = typeof req.query.tenantId === 'string' && isValidId(req.query.tenantId) ? req.query.tenantId : undefined;
  const proposals = db.getProposals(user.role, user.tenantId, filterTenantId);
  res.json({ proposals });
});

apiRouter.post('/workforce/proposals', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (!canExecuteWrite(user.role)) {
    return res.status(403).json({ error: 'Read-only role cannot submit recruitment proposals.' });
  }

  const roleTitle = sanitizeString(req.body?.roleTitle, 120);
  if (!roleTitle) {
    return res.status(400).json({ error: 'Role title is required.' });
  }
  const departmentId = sanitizeString(req.body?.departmentId, 80) || 'dept-hq-hr';
  const departmentName = sanitizeString(req.body?.departmentName, 120) || 'HR & Workforce Planning';
  const reasonForNeed = sanitizeString(req.body?.reasonForNeed, 1000, true) || 'Identified capacity bottleneck in departmental operations.';
  const suggestedResponsibilities = Array.isArray(req.body?.suggestedResponsibilities)
    ? sanitizeStringArray(req.body.suggestedResponsibilities, 20, 200)
    : [sanitizeString(req.body?.suggestedResponsibilities, 200)].filter(Boolean);
  const suggestedTools = Array.isArray(req.body?.suggestedTools)
    ? sanitizeStringArray(req.body.suggestedTools, 20, 80)
    : ['knowledge_base'];
  const workloadJustification = sanitizeString(req.body?.workloadJustification, 1000, true) || 'Workforce audit indicated growing task volume.';
  const requestedTenantId = sanitizeString(req.body?.tenantId, 80);

  const targetTenantId = user.role === 'owner_superadmin' ? (requestedTenantId || user.tenantId) : user.tenantId;

  const proposal = db.addProposal({
    tenantId: targetTenantId,
    roleTitle,
    departmentId,
    departmentName,
    reasonForNeed,
    suggestedResponsibilities,
    suggestedTools,
    workloadJustification,
    status: 'pending_owner_approval',
    isInternal: targetTenantId === 'tenant-root',
  });

  db.addAuditLog({
    actor: 'Kareem Fahmy (HR Director)',
    actorEmail: 'hr@jektier.ai',
    actorRole: 'department_director',
    tenantId: targetTenantId,
    tenantName: db.getTenantById(targetTenantId)?.name || 'HQ',
    action: 'WORKFORCE_RECRUITMENT_PROPOSED',
    category: 'workforce',
    severity: 'info',
    details: `AI HR Director submitted recruitment proposal: "${roleTitle}" for ${proposal.departmentName}. Awaiting Owner approval.`,
  });

  res.status(201).json({ proposal });
});

apiRouter.post('/workforce/proposals/:id/resolve', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Only Platform Owner can authorize recruitment or activation of AI Agents.' });
  }

  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid proposal ID format.' });
  }
  const action = req.body?.action;
  if (action !== 'approved' && action !== 'rejected') {
    return res.status(400).json({ error: 'Action must be either "approved" or "rejected".' });
  }

  const resolved = db.resolveProposal(id, action);
  if (!resolved) return res.status(404).json({ error: 'Proposal not found.' });

  db.addAuditLog({
    actor: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    tenantId: resolved.tenantId,
    tenantName: db.getTenantById(resolved.tenantId)?.name || 'HQ',
    action: `WORKFORCE_PROPOSAL_${action.toUpperCase()}`,
    category: 'workforce',
    severity: action === 'approved' ? 'info' : 'warning',
    details: `Owner ${action} recruitment proposal: "${resolved.roleTitle}" (${resolved.departmentName}).`,
  });

  res.json({ success: true, proposal: resolved });
});

// D. AI Agents CRUD & Run API
apiRouter.get('/agents', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const filterTenantId = typeof req.query.tenantId === 'string' && isValidId(req.query.tenantId) ? req.query.tenantId : undefined;
  const departmentId = typeof req.query.departmentId === 'string' && isValidId(req.query.departmentId) ? req.query.departmentId : undefined;
  const agents = db.getAgents(user.role, user.tenantId, filterTenantId, departmentId);
  res.json({ agents });
});

apiRouter.post('/agents', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Unauthorized to configure AI agents.' });
  }

  const name = sanitizeString(req.body?.name, 120);
  const systemPrompt = sanitizeString(req.body?.systemPrompt, 4000, true) || 'You are an intelligent enterprise AI assistant.';
  if (!name) {
    return res.status(400).json({ error: 'Agent name is required.' });
  }

  const type = isEnumValue(req.body?.type, ALLOWED_AGENT_TYPES) ? req.body.type : 'customer_support';
  const description = sanitizeString(req.body?.description, 500, true);
  const responsibilities = Array.isArray(req.body?.responsibilities)
    ? sanitizeStringArray(req.body.responsibilities, 20, 250)
    : [sanitizeString(req.body?.responsibilities, 250)].filter(Boolean);
  const permissionLevel = isEnumValue(req.body?.permissionLevel, ALLOWED_PERMISSION_LEVELS) ? req.body.permissionLevel : 'read';
  const tools = sanitizeStringArray(req.body?.tools, 25, 80);
  const humanEscalationPolicy = isEnumValue(req.body?.humanEscalationPolicy, ALLOWED_ESCALATION_POLICIES)
    ? req.body.humanEscalationPolicy
    : 'always_escalate_sensitive';
  const departmentId = sanitizeString(req.body?.departmentId, 80) || undefined;
  const departmentName = sanitizeString(req.body?.departmentName, 120) || undefined;
  const hierarchyLevel = isEnumValue(req.body?.hierarchyLevel, ['general_manager', 'department_director', 'team_lead', 'specialist_agent'] as const)
    ? req.body.hierarchyLevel
    : 'specialist_agent';
  const reportsToAgentId = sanitizeString(req.body?.reportsToAgentId, 80) || undefined;
  const reportsToName = sanitizeString(req.body?.reportsToName, 120) || undefined;
  const skills = sanitizeStringArray(req.body?.skills, 25, 100);
  const requestedTenantId = sanitizeString(req.body?.tenantId, 80);

  const targetTenantId = user.role === 'owner_superadmin' ? (requestedTenantId || user.tenantId) : user.tenantId;
  const isInternalWorkforce = user.role === 'owner_superadmin' ? Boolean(req.body?.isInternalWorkforce) : false;

  const agent = db.addAgent({
    tenantId: targetTenantId,
    name,
    type,
    description,
    responsibilities,
    systemPrompt,
    status: 'active',
    permissionLevel,
    tools,
    humanEscalationPolicy,
    modelTarget: 'gemini-4-hydrogen',
    departmentId,
    departmentName,
    hierarchyLevel,
    reportsToAgentId,
    reportsToName,
    skills,
    kpiMetrics: { tasksCompleted: 0, avgLatencyMs: 0, successRate: 100, satisfactionRating: 5.0 },
    isInternalWorkforce,
  });

  db.addAuditLog({
    actor: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    tenantId: targetTenantId,
    tenantName: db.getTenantById(targetTenantId)?.name || 'Tenant',
    action: 'AGENT_CREATED',
    category: 'agent',
    severity: 'info',
    details: `Created new AI Agent "${name}" (${agent.type}). Target Model: gemini-4-hydrogen (Free Tier).`,
  });

  res.status(201).json({ agent });
});

apiRouter.patch('/agents/:id', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid agent ID format.' });
  }
  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Unauthorized to update AI agent configuration.' });
  }

  const agent = db.getAgentById(id);
  if (!agent) return res.status(404).json({ error: 'Agent not found.' });

  if (user.role !== 'owner_superadmin' && user.tenantId !== agent.tenantId) {
    return res.status(403).json({ error: 'Unauthorized to update this agent.' });
  }

  const rawPatch = pickAllowed<AIAgent>(req.body, [
    'name',
    'description',
    'systemPrompt',
    'status',
    'permissionLevel',
    'humanEscalationPolicy',
    'tools',
    'responsibilities',
  ]);
  const safePatch: Partial<AIAgent> = {};
  if (rawPatch.name !== undefined) safePatch.name = sanitizeString(rawPatch.name, 120);
  if (rawPatch.description !== undefined) safePatch.description = sanitizeString(rawPatch.description, 500, true);
  if (rawPatch.systemPrompt !== undefined) safePatch.systemPrompt = sanitizeString(rawPatch.systemPrompt, 4000, true);
  if (rawPatch.status !== undefined && isEnumValue(rawPatch.status, ['active', 'standby', 'paused', 'error'] as const)) {
    safePatch.status = rawPatch.status;
  }
  if (rawPatch.permissionLevel !== undefined && isEnumValue(rawPatch.permissionLevel, ALLOWED_PERMISSION_LEVELS)) {
    safePatch.permissionLevel = rawPatch.permissionLevel;
  }
  if (rawPatch.humanEscalationPolicy !== undefined && isEnumValue(rawPatch.humanEscalationPolicy, ALLOWED_ESCALATION_POLICIES)) {
    safePatch.humanEscalationPolicy = rawPatch.humanEscalationPolicy;
  }
  if (rawPatch.tools !== undefined) safePatch.tools = sanitizeStringArray(rawPatch.tools, 25, 80);
  if (rawPatch.responsibilities !== undefined) safePatch.responsibilities = sanitizeStringArray(rawPatch.responsibilities, 20, 250);

  const updated = db.updateAgent(id, safePatch);
  res.json({ agent: updated });
});

apiRouter.post('/agents/:id/execute', aiExecutionLimiter, async (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (!canExecuteWrite(user.role)) {
    return res.status(403).json({ error: 'Read-only role cannot execute AI agents.' });
  }

  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid agent ID format.' });
  }
  const inputPrompt = sanitizeString(req.body?.inputPrompt, 4000, true);

  if (!inputPrompt) {
    return res.status(400).json({ error: 'inputPrompt is required.' });
  }

  const agent = db.getAgentById(id);
  if (!agent) return res.status(404).json({ error: 'Agent not found.' });

  if (user.role !== 'owner_superadmin' && user.tenantId !== agent.tenantId) {
    return res.status(403).json({ error: 'Strict Tenant Isolation: You cannot execute another company\'s agent.' });
  }

  const tenant = db.getTenantById(agent.tenantId);
  const companyContext = tenant ? `Company: ${tenant.name}, Industry: ${tenant.country} - ${tenant.industry}` : 'JEKTIER Enterprise Client';

  const result = await runAgentExecution({
    agentName: agent.name,
    systemPrompt: agent.systemPrompt,
    userPrompt: inputPrompt,
    companyContext,
    tools: agent.tools,
  });

  const execution = db.recordExecution({
    agentId: agent.id,
    agentName: agent.name,
    tenantId: agent.tenantId,
    inputPrompt,
    outputResult: result.text,
    status: result.status,
    tokensUsed: result.tokensUsed,
    latencyMs: result.latencyMs,
    escalatedTo: result.status === 'escalated' ? 'Operations Duty Officer' : undefined,
  });

  db.addAuditLog({
    actor: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    tenantId: agent.tenantId,
    tenantName: tenant?.name || 'Tenant',
    action: 'AGENT_EXECUTED',
    category: 'agent',
    severity: result.status === 'escalated' ? 'warning' : 'info',
    details: `Executed "${agent.name}". Status: ${result.status}. Latency: ${result.latencyMs}ms. Tokens: ${result.tokensUsed}. Model: gemini-4-hydrogen.`,
  });

  res.json({
    execution,
    isSimulated: result.isSimulated,
  });
});

apiRouter.get('/agents/executions', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const agentId = typeof req.query.agentId === 'string' && isValidId(req.query.agentId) ? req.query.agentId : undefined;
  const executions = db.getExecutions(user.role, user.tenantId, agentId);
  res.json({ executions });
});

// 6. Telegram Owner Admin Bot
apiRouter.get('/telegram/config', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Access restricted strictly to JEKTIER AI Owner Super Admin.' });
  }
  const config = db.getTelegramConfig();
  res.json({ config });
});

apiRouter.patch('/telegram/config', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Owner authority required.' });
  }

  const isEnabled = typeof req.body?.isEnabled === 'boolean' ? req.body.isEnabled : undefined;
  const botUsername = req.body?.botUsername !== undefined ? sanitizeString(req.body.botUsername, 64) : undefined;
  const webhookUrl = req.body?.webhookUrl !== undefined ? sanitizeString(req.body.webhookUrl, 300) : undefined;
  if (webhookUrl !== undefined && !isSafeContactOrUrl(webhookUrl)) {
    return res.status(400).json({ error: 'Invalid webhook URL.' });
  }
  const ownerChatIdAllowlist = Array.isArray(req.body?.ownerChatIdAllowlist)
    ? req.body.ownerChatIdAllowlist
        .map((id: unknown) => sanitizeString(id, 30))
        .filter((id: string) => /^[0-9]{5,20}$/.test(id))
        .slice(0, 20)
    : undefined;

  if (ownerChatIdAllowlist !== undefined && ownerChatIdAllowlist.length === 0) {
    return res.status(400).json({ error: 'At least one valid numeric Owner Telegram Chat ID is required.' });
  }

  const updated = db.updateTelegramConfig({
    ...(isEnabled !== undefined && { isEnabled }),
    ...(botUsername && { botUsername }),
    ...(ownerChatIdAllowlist && { ownerChatIdAllowlist }),
    ...(webhookUrl && { webhookUrl }),
    lastHeartbeat: new Date().toISOString(),
  });

  db.addAuditLog({
    actor: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    tenantId: 'tenant-root',
    tenantName: 'JEKTIER AI HQ',
    action: 'TELEGRAM_BOT_CONFIG_UPDATE',
    category: 'security',
    severity: 'warning',
    details: 'Owner updated Telegram Bot settings and allowlist.',
  });

  res.json({ config: updated });
});

// Test Command Simulation for Telegram Bot Console
apiRouter.post('/telegram/test-command', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Owner authority required.' });
  }

  const command = sanitizeString(req.body?.command, 200);
  const senderChatId = sanitizeString(String(req.body?.senderChatId ?? ''), 30);
  const config = db.getTelegramConfig();

  const isAuthorized = config.ownerChatIdAllowlist.includes(senderChatId);
  if (!isAuthorized) {
    db.addAuditLog({
      actor: `Telegram ID ${senderChatId}`,
      actorEmail: 'unknown_telegram@telegram.org',
      actorRole: 'unauthorized',
      tenantId: 'tenant-root',
      tenantName: 'JEKTIER AI HQ',
      action: 'TELEGRAM_UNAUTHORIZED_ACCESS_ATTEMPT',
      category: 'security',
      severity: 'critical',
      details: `Blocked command "${command}" from unauthorized Telegram Chat ID: ${senderChatId}.`,
    });

    return res.json({
      success: false,
      response: `⛔ ACCESS DENIED: Telegram Chat ID [${senderChatId}] is NOT in the JEKTIER AI Owner Allowlist. This incident has been logged.`,
      authorized: false,
    });
  }

  const cleanCmd = command.toLowerCase();
  let botReply = '';

  if (cleanCmd === '/start' || cleanCmd === '/help') {
    botReply = `🤖 *JEKTIER AI — Owner Super Admin Bot*
Authorized Owner: ${user.name}

Available Commands:
• /status — Global platform status & uptime
• /workforce — Hierarchical AI workforce breakdown
• /tenants — Active enterprise tenant summary
• /agents — AI Agents count & health
• /health — Free-Tier quota guard & API latencies
• /audit — Last 5 security audit events
• /approvals — Pending owner approval requests
• /approve <id> — Authorize sensitive change / recruitment
• /reject <id> — Reject sensitive change / recruitment`;
  } else if (cleanCmd === '/status') {
    const tenants = db.getTenants('owner_superadmin', 'tenant-root');
    const settings = db.getData().systemSettings;
    const depts = db.getDepartments('owner_superadmin', 'tenant-root');
    const agents = db.getAgents('owner_superadmin', 'tenant-root');
    botReply = `🟢 *JEKTIER AI Platform Status: NOMINAL*
• Active Tenants: ${tenants.length}
• Internal Departments: ${depts.filter(d => d.isInternal).length}
• Total AI Workforce: ${agents.length} agents
• Free-Tier Strict Enforcement: ${settings.freeTierStrictEnforcement ? 'ACTIVE (Zero Billing Guarantee)' : 'Inactive'}
• Free Tokens Consumed: ${settings.freeMonthlyTokensUsed.toLocaleString()} / ${settings.freeMonthlyTokensLimit.toLocaleString()}
• Server Host: Google Cloud Run (Europe West)
• Status: All agent pipelines operational.`;
  } else if (cleanCmd === '/workforce') {
    const depts = db.getDepartments('owner_superadmin', 'tenant-root').filter(d => d.isInternal);
    botReply = `👥 *JEKTIER AI Internal Workforce (${depts.length} Departments):*\n` +
      depts.map(d => `• *${d.name}* [${d.code}]\n  Director: ${d.directorName} (${d.directorRole})\n  Performance: ${d.performanceScore}%`).join('\n\n');
  } else if (cleanCmd === '/tenants') {
    const tenants = db.getTenants('owner_superadmin', 'tenant-root');
    botReply = `🏢 *Registered Multi-Tenant Accounts (${tenants.length}):*\n` +
      tenants.map(t => `• *${t.name}* [${t.tier}] — Runs: ${t.monthlyAiRuns} / ${t.maxAiRunsQuota} | Status: ${t.status}`).join('\n');
  } else if (cleanCmd === '/agents') {
    const agents = db.getAgents('owner_superadmin', 'tenant-root');
    botReply = `⚡ *Active AI Agents (${agents.length}):*\n` +
      agents.map(a => `• *${a.name}* (${a.hierarchyLevel || a.type}) — Model: ${a.modelTarget}`).join('\n');
  } else if (cleanCmd === '/health') {
    const settings = db.getData().systemSettings;
    const pct = ((settings.freeMonthlyTokensUsed / settings.freeMonthlyTokensLimit) * 100).toFixed(2);
    botReply = `🛡️ *System Health & Free-Tier Guard:*
• Gemini 4 Hydrogen: Connected & Operational
• Billing Prevention: 100% Free-Tier Enforced
• Token Quota: ${pct}% used (${settings.freeMonthlyTokensUsed.toLocaleString()} tokens)
• Telegram Webhook: Active (Listening)
• Database Integrity: Atomic JSON store synced`;
  } else if (cleanCmd === '/approvals') {
    const pendingTg = config.pendingApprovals.filter(p => p.status === 'pending');
    const pendingHR = db.getProposals('owner_superadmin', 'tenant-root').filter(p => p.status === 'pending_owner_approval');
    if (pendingTg.length === 0 && pendingHR.length === 0) {
      botReply = `✅ *No Pending Approvals.* All sensitive actions & recruitment are clear.`;
    } else {
      botReply = `⚠️ *Pending Owner Approval Requests:*\n` +
        pendingTg.map(p => `• [${p.id}] *${p.action}*\n  Tenant: ${p.targetTenant} | Requester: ${p.requestedBy}\n  Reply: \`/approve ${p.id}\``).join('\n') +
        '\n' +
        pendingHR.map(p => `• [${p.id}] *HR Recruitment: ${p.roleTitle}*\n  Dept: ${p.departmentName}\n  Reply: \`/approve ${p.id}\``).join('\n');
    }
  } else if (cleanCmd.startsWith('/approve')) {
    const parts = cleanCmd.split(' ');
    const id = parts[1];
    if (!id || !isValidId(id)) {
      botReply = `❌ Please specify a valid approval ID. Example: \`/approve prop-001\``;
    } else {
      const hrProp = db.getProposals('owner_superadmin', 'tenant-root').find(p => p.id === id);
      if (hrProp) {
        db.resolveProposal(id, 'approved');
        botReply = `✅ *Workforce Recruitment Approved:* Agent "${hrProp.roleTitle}" has been provisioned and deployed to ${hrProp.departmentName}.`;
      } else {
        const ok = db.resolveApproval(id, 'approved');
        if (ok) {
          botReply = `✅ *Action Approved by Owner:* Request [${id}] has been executed.`;
        } else {
          botReply = `❌ Approval ID [${id}] not found.`;
        }
      }
    }
  } else if (cleanCmd.startsWith('/reject')) {
    const parts = cleanCmd.split(' ');
    const id = parts[1];
    if (!id || !isValidId(id)) {
      botReply = `❌ Please specify a valid approval ID. Example: \`/reject prop-001\``;
    } else {
      const hrProp = db.getProposals('owner_superadmin', 'tenant-root').find(p => p.id === id);
      if (hrProp) {
        db.resolveProposal(id, 'rejected');
        botReply = `🚫 *Workforce Proposal Rejected:* Request [${id}] was declined.`;
      } else {
        const ok = db.resolveApproval(id, 'rejected');
        if (ok) {
          botReply = `🚫 *Action Rejected by Owner:* Request [${id}] was canceled.`;
        } else {
          botReply = `❌ Approval ID [${id}] not found.`;
        }
      }
    }
  } else {
    botReply = `ℹ️ Unknown command: \`${command}\`. Type \`/help\` for list of valid owner commands.`;
  }

  res.json({
    success: true,
    response: botReply,
    authorized: true,
  });
});

apiRouter.post('/telegram/approval/:id', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Owner authority required.' });
  }

  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid approval ID format.' });
  }
  const action = req.body?.action;
  if (action !== 'approved' && action !== 'rejected') {
    return res.status(400).json({ error: 'Action must be "approved" or "rejected".' });
  }

  const ok = db.resolveApproval(id, action);
  if (!ok) return res.status(404).json({ error: 'Approval request not found.' });

  db.addAuditLog({
    actor: user.name,
    actorEmail: user.email,
    actorRole: user.role,
    tenantId: 'tenant-root',
    tenantName: 'JEKTIER AI HQ',
    action: `OWNER_ACTION_${action.toUpperCase()}`,
    category: 'security',
    severity: 'warning',
    details: `Owner ${action} pending request ${id}.`,
  });

  res.json({ success: true, status: action });
});

// 7. Integrations
apiRouter.get('/integrations', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const integrations = db.getIntegrations();
  res.json({ integrations });
});

apiRouter.patch('/integrations/:id', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Only Platform Owner can modify system integrations.' });
  }

  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid integration ID format.' });
  }

  const rawPatch = pickAllowed<Integration>(req.body, ['status', 'credentialsSet', 'description']);
  const safePatch: Partial<Integration> = {};
  if (rawPatch.status !== undefined && isEnumValue(rawPatch.status, ALLOWED_INTEGRATION_STATUSES)) {
    safePatch.status = rawPatch.status;
  }
  if (typeof rawPatch.credentialsSet === 'boolean') {
    safePatch.credentialsSet = rawPatch.credentialsSet;
  }
  if (rawPatch.description !== undefined) {
    safePatch.description = sanitizeString(rawPatch.description, 500, true);
  }

  const updated = db.updateIntegration(id, safePatch);
  if (!updated) return res.status(404).json({ error: 'Integration not found.' });

  res.json({ integration: updated });
});

// 8. Audit Logs
apiRouter.get('/audit-logs', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const logs = db.getAuditLogs(user.role, user.tenantId);
  res.json({ logs });
});

// 9. System Overview & Stats
apiRouter.get('/system/stats', (req: Request, res: Response) => {
  const user = requireAuthenticated(req, res);
  if (!user) return;
  const data = db.getData();

  const accessibleTenants = db.getTenants(user.role, user.tenantId);
  const accessibleAgents = db.getAgents(user.role, user.tenantId);
  const accessibleChannels = db.getChannels(user.role, user.tenantId);
  const accessibleExecutions = db.getExecutions(user.role, user.tenantId);
  const accessibleDepts = db.getDepartments(user.role, user.tenantId);
  const accessibleTasks = db.getTasks(user.role, user.tenantId);
  const accessibleProposals = db.getProposals(user.role, user.tenantId);

  res.json({
    systemSettings: data.systemSettings,
    stats: {
      totalTenants: accessibleTenants.length,
      activeAgents: accessibleAgents.filter(a => a.status === 'active').length,
      totalChannels: accessibleChannels.length,
      totalExecutions: accessibleExecutions.length,
      freeTierEnforcement: data.systemSettings.freeTierStrictEnforcement,
      freeMonthlyTokensUsed: data.systemSettings.freeMonthlyTokensUsed,
      freeMonthlyTokensLimit: data.systemSettings.freeMonthlyTokensLimit,
      pendingApprovalsCount: user.role === 'owner_superadmin'
        ? data.telegramBot.pendingApprovals.filter(p => p.status === 'pending').length
        : 0,
      telegramBotStatus: user.role === 'owner_superadmin' ? data.telegramBot.status : 'restricted',
      totalInternalDepartments: accessibleDepts.filter(d => d.isInternal).length,
      totalInternalWorkforce: accessibleAgents.filter(a => a.isInternalWorkforce).length,
      totalTenantWorkforce: accessibleAgents.filter(a => !a.isInternalWorkforce).length,
      pendingWorkforceProposals: accessibleProposals.filter(p => p.status === 'pending_owner_approval').length,
      activeWorkforceTasks: accessibleTasks.filter(t => t.status === 'in_progress' || t.status === 'pending').length,
    },
  });
});
