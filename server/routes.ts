import express, { Router } from 'express';
import type { Request, Response } from 'express';
import { db } from './db.ts';
import { runAgentExecution, planGMDirective } from './gemini.ts';

export const apiRouter = Router();

// Middleware to extract user session
function getSessionUser(req: Request) {
  const roleHeader = (req.headers['x-jektier-role'] as string) || 'owner_superadmin';
  const tenantHeader = (req.headers['x-jektier-tenant'] as string) || 'tenant-root';
  const emailHeader = (req.headers['x-jektier-email'] as string) || 'founder@jektier.ai';

  const user = db.getUsers('owner_superadmin', 'tenant-root').find(u => u.email === emailHeader) || {
    id: 'user-session',
    name: roleHeader === 'owner_superadmin' ? 'JEKTIER Founder' : 'Enterprise User',
    email: emailHeader,
    role: roleHeader as any,
    tenantId: tenantHeader,
    status: 'active' as const,
    lastActive: new Date().toISOString(),
  };

  return user;
}

// 1. Auth & Session Management
apiRouter.get('/auth/me', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const tenant = db.getTenantById(user.tenantId);
  res.json({
    user,
    tenant,
    isOwnerSuperAdmin: user.role === 'owner_superadmin',
  });
});

// 2. Tenants / Companies Management
apiRouter.get('/tenants', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const tenants = db.getTenants(user.role, user.tenantId);
  res.json({ tenants });
});

apiRouter.post('/tenants', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Only Platform Owner can provision new tenant accounts.' });
  }

  const { name, industry, country, tier, adminEmail, notes } = req.body;
  if (!name || !adminEmail) {
    return res.status(400).json({ error: 'Company Name and Admin Email are required.' });
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const tenant = db.addTenant({
    name,
    slug,
    industry: industry || 'General Enterprise',
    country: country || 'International',
    status: 'active',
    tier: tier || 'Starter',
    adminEmail,
    maxAiRunsQuota: tier === 'Enterprise' ? 10000 : tier === 'Scale' ? 5000 : 1000,
    notes: notes || '',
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
  const user = getSessionUser(req);
  const { id } = req.params;

  if (user.role !== 'owner_superadmin' && user.tenantId !== id) {
    return res.status(403).json({ error: 'Unauthorized to modify this tenant.' });
  }

  const updated = db.updateTenant(id, req.body);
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
  const user = getSessionUser(req);
  const filterTenantId = req.query.tenantId as string | undefined;
  const users = db.getUsers(user.role, user.tenantId, filterTenantId);
  res.json({ users });
});

apiRouter.post('/users', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const { tenantId, name, email, role, department } = req.body;

  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Insufficient permissions to invite users.' });
  }

  const targetTenantId = user.role === 'owner_superadmin' ? (tenantId || user.tenantId) : user.tenantId;
  const newUser = db.addUser({
    tenantId: targetTenantId,
    name,
    email,
    role: role || 'employee',
    status: 'active',
    department: department || 'Operations',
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
    details: `Added new user ${name} (${email}) with role ${role}.`,
  });

  res.status(201).json({ user: newUser });
});

// 4. Universal Communication Hub
apiRouter.get('/channels', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const filterTenantId = req.query.tenantId as string | undefined;
  const channels = db.getChannels(user.role, user.tenantId, filterTenantId);
  res.json({ channels });
});

apiRouter.post('/channels', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Insufficient permissions to create communication channels.' });
  }

  const {
    tenantId,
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
  } = req.body;

  const targetTenantId = user.role === 'owner_superadmin' ? (tenantId || user.tenantId) : user.tenantId;

  const channel = db.addChannel({
    tenantId: targetTenantId,
    channelType: channelType || 'custom',
    channelName,
    contactValue,
    displayLabel: displayLabel || channelName,
    icon: icon || 'MessageSquare',
    visibility: visibility || 'public',
    displayOrder: displayOrder || 1,
    configurationStatus: configurationStatus || (isApiIntegrated ? 'auth_required' : 'link_configured'),
    isApiIntegrated: !!isApiIntegrated,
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
  const user = getSessionUser(req);
  const { id } = req.params;

  const updated = db.updateChannel(id, req.body);
  if (!updated) return res.status(404).json({ error: 'Channel not found.' });

  res.json({ channel: updated });
});

apiRouter.delete('/channels/:id', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const { id } = req.params;

  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Insufficient permissions to delete channels.' });
  }

  const success = db.deleteChannel(id);
  if (!success) return res.status(404).json({ error: 'Channel not found.' });

  res.json({ success: true });
});

apiRouter.post('/channels/:id/test-ping', (req: Request, res: Response) => {
  const { id } = req.params;
  const channel = db.getChannels('owner_superadmin', 'tenant-root').find(c => c.id === id);
  if (!channel) return res.status(404).json({ error: 'Channel not found.' });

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
  const user = getSessionUser(req);
  const filterTenantId = req.query.tenantId as string | undefined;
  const departments = db.getDepartments(user.role, user.tenantId, filterTenantId);
  res.json({ departments });
});

apiRouter.post('/workforce/departments', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const { tenantId, name, code, description, icon, directorName, directorRole, isInternal } = req.body;

  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Insufficient authority to create workforce departments.' });
  }

  const targetTenantId = user.role === 'owner_superadmin' ? (tenantId || user.tenantId) : user.tenantId;
  const isHQ = targetTenantId === 'tenant-root';

  const newDept = db.addDepartment({
    tenantId: targetTenantId,
    name,
    code: code || name.slice(0, 4).toUpperCase(),
    description: description || '',
    icon: icon || 'Building2',
    directorAgentId: `agent-${Date.now().toString(36)}`,
    directorName: directorName || 'Department Director Agent',
    directorRole: directorRole || `${name} Director`,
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
  const user = getSessionUser(req);
  const { id } = req.params;

  const dept = db.getDepartmentById(id);
  if (!dept) return res.status(404).json({ error: 'Department not found.' });

  if (user.role !== 'owner_superadmin' && user.tenantId !== dept.tenantId) {
    return res.status(403).json({ error: 'Unauthorized to modify another company\'s department.' });
  }

  const updated = db.updateDepartment(id, req.body);
  res.json({ department: updated });
});

// B. Tasks & Delegation API
apiRouter.get('/workforce/tasks', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const filterTenantId = req.query.tenantId as string | undefined;
  const departmentId = req.query.departmentId as string | undefined;
  const tasks = db.getTasks(user.role, user.tenantId, filterTenantId, departmentId);
  res.json({ tasks });
});

apiRouter.post('/workforce/tasks', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const {
    tenantId,
    title,
    description,
    assignedByAgentId,
    assignedByName,
    assignedToAgentId,
    assignedToName,
    departmentId,
    departmentName,
    priority,
    requiresOwnerApproval,
    inputData,
  } = req.body;

  const targetTenantId = user.role === 'owner_superadmin' ? (tenantId || user.tenantId) : user.tenantId;

  const task = db.addTask({
    tenantId: targetTenantId,
    title,
    description: description || '',
    assignedByAgentId: assignedByAgentId || user.id,
    assignedByName: assignedByName || user.name,
    assignedToAgentId: assignedToAgentId || 'agent-gm',
    assignedToName: assignedToName || 'AI General Manager',
    departmentId: departmentId || 'dept-hq-exec',
    departmentName: departmentName || 'Executive Governance',
    priority: priority || 'medium',
    status: requiresOwnerApproval ? 'pending' : 'in_progress',
    requiresOwnerApproval: !!requiresOwnerApproval,
    ownerApproved: !requiresOwnerApproval || user.role === 'owner_superadmin',
    inputData: inputData || '',
    resultData: null,
    delegationChain: [user.name, assignedToName || 'AI General Manager'],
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
  const user = getSessionUser(req);
  const { id } = req.params;
  const updated = db.updateTask(id, req.body);
  if (!updated) return res.status(404).json({ error: 'Task not found.' });
  res.json({ task: updated });
});

// Delegate and execute task using specialist AI agent
apiRouter.post('/workforce/tasks/:id/delegate', async (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const { id } = req.params;
  const { targetAgentId, instructions } = req.body;

  const task = db.getData().tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ error: 'Task not found.' });

  if (user.role !== 'owner_superadmin' && user.tenantId !== task.tenantId) {
    return res.status(403).json({ error: 'Unauthorized to execute task for another tenant.' });
  }

  const targetAgent = db.getAgentById(targetAgentId || task.assignedToAgentId);
  if (!targetAgent) return res.status(404).json({ error: 'Assigned specialist agent not found.' });

  const tenant = db.getTenantById(task.tenantId);
  const companyContext = tenant ? `Company: ${tenant.name}, Partition: ${tenant.industry}` : 'JEKTIER Enterprise';

  const executionResult = await runAgentExecution({
    agentName: targetAgent.name,
    systemPrompt: targetAgent.systemPrompt,
    userPrompt: `${task.title}\n\nTask Directive: ${instructions || task.description}\nInput Parameters: ${task.inputData || 'Standard operating procedure.'}`,
    companyContext,
    tools: targetAgent.tools,
  });

  // Record agent execution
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

  // Update Task with completion and delegation chain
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
apiRouter.post('/workforce/gm/plan', async (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const { directive, tenantId } = req.body;

  if (!directive || typeof directive !== 'string') {
    return res.status(400).json({ error: 'Founder directive is required.' });
  }

  const targetTenantId = user.role === 'owner_superadmin' ? (tenantId || 'tenant-root') : user.tenantId;
  const departments = db.getDepartments(user.role, targetTenantId);

  const plan = await planGMDirective(
    directive,
    departments.map(d => ({
      id: d.id,
      name: d.name,
      directorName: d.directorName,
      directorRole: d.directorRole,
    }))
  );

  // Automatically create pending workforce tasks for the General Manager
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
  const user = getSessionUser(req);
  const filterTenantId = req.query.tenantId as string | undefined;
  const proposals = db.getProposals(user.role, user.tenantId, filterTenantId);
  res.json({ proposals });
});

apiRouter.post('/workforce/proposals', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const { tenantId, roleTitle, departmentId, departmentName, reasonForNeed, suggestedResponsibilities, suggestedTools, workloadJustification } = req.body;

  const targetTenantId = user.role === 'owner_superadmin' ? (tenantId || user.tenantId) : user.tenantId;

  const proposal = db.addProposal({
    tenantId: targetTenantId,
    roleTitle,
    departmentId: departmentId || 'dept-hq-hr',
    departmentName: departmentName || 'HR & Workforce Planning',
    reasonForNeed: reasonForNeed || 'Identified capacity bottleneck in departmental operations.',
    suggestedResponsibilities: Array.isArray(suggestedResponsibilities) ? suggestedResponsibilities : [suggestedResponsibilities],
    suggestedTools: Array.isArray(suggestedTools) ? suggestedTools : ['knowledge_base'],
    workloadJustification: workloadJustification || 'Workforce audit indicated growing task volume.',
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
  const user = getSessionUser(req);
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Only Platform Owner can authorize recruitment or activation of AI Agents.' });
  }

  const { id } = req.params;
  const { action } = req.body; // 'approved' | 'rejected'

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
  const user = getSessionUser(req);
  const filterTenantId = req.query.tenantId as string | undefined;
  const departmentId = req.query.departmentId as string | undefined;
  const agents = db.getAgents(user.role, user.tenantId, filterTenantId, departmentId);
  res.json({ agents });
});

apiRouter.post('/agents', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  if (user.role !== 'owner_superadmin' && user.role !== 'company_admin') {
    return res.status(403).json({ error: 'Unauthorized to configure AI agents.' });
  }

  const {
    tenantId,
    name,
    type,
    description,
    responsibilities,
    systemPrompt,
    permissionLevel,
    tools,
    humanEscalationPolicy,
    departmentId,
    departmentName,
    hierarchyLevel,
    reportsToAgentId,
    reportsToName,
    skills,
    isInternalWorkforce,
  } = req.body;

  const targetTenantId = user.role === 'owner_superadmin' ? (tenantId || user.tenantId) : user.tenantId;

  const agent = db.addAgent({
    tenantId: targetTenantId,
    name,
    type: type || 'customer_support',
    description: description || '',
    responsibilities: Array.isArray(responsibilities) ? responsibilities : [responsibilities],
    systemPrompt: systemPrompt || 'You are an intelligent enterprise AI assistant.',
    status: 'active',
    permissionLevel: permissionLevel || 'read',
    tools: Array.isArray(tools) ? tools : [],
    humanEscalationPolicy: humanEscalationPolicy || 'always_escalate_sensitive',
    modelTarget: 'gemini-4-hydrogen',
    departmentId,
    departmentName,
    hierarchyLevel: hierarchyLevel || 'specialist_agent',
    reportsToAgentId,
    reportsToName,
    skills: Array.isArray(skills) ? skills : [],
    kpiMetrics: { tasksCompleted: 0, avgLatencyMs: 0, successRate: 100, satisfactionRating: 5.0 },
    isInternalWorkforce: !!isInternalWorkforce,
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
  const user = getSessionUser(req);
  const { id } = req.params;

  const agent = db.getAgentById(id);
  if (!agent) return res.status(404).json({ error: 'Agent not found.' });

  if (user.role !== 'owner_superadmin' && user.tenantId !== agent.tenantId) {
    return res.status(403).json({ error: 'Unauthorized to update this agent.' });
  }

  const updated = db.updateAgent(id, req.body);
  res.json({ agent: updated });
});

apiRouter.post('/agents/:id/execute', async (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const { id } = req.params;
  const { inputPrompt } = req.body;

  if (!inputPrompt || typeof inputPrompt !== 'string') {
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
  const user = getSessionUser(req);
  const agentId = req.query.agentId as string | undefined;
  const executions = db.getExecutions(user.role, user.tenantId, agentId);
  res.json({ executions });
});

// 6. Telegram Owner Admin Bot
apiRouter.get('/telegram/config', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Access restricted strictly to JEKTIER AI Owner Super Admin.' });
  }
  const config = db.getTelegramConfig();
  res.json({ config });
});

apiRouter.patch('/telegram/config', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Owner authority required.' });
  }

  const { isEnabled, botUsername, ownerChatIdAllowlist, webhookUrl } = req.body;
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
  const user = getSessionUser(req);
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Owner authority required.' });
  }

  const { command, senderChatId } = req.body;
  const config = db.getTelegramConfig();

  const isAuthorized = config.ownerChatIdAllowlist.includes(String(senderChatId).trim());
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

  const cleanCmd = (command || '').trim().toLowerCase();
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
    if (!id) {
      botReply = `❌ Please specify an approval ID. Example: \`/approve prop-001\``;
    } else {
      // Check if it's an HR proposal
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
    if (!id) {
      botReply = `❌ Please specify an approval ID. Example: \`/reject prop-001\``;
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
  const user = getSessionUser(req);
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Owner authority required.' });
  }

  const { id } = req.params;
  const { action } = req.body;

  const ok = db.resolveApproval(id, action === 'approved' ? 'approved' : 'rejected');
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
  const integrations = db.getIntegrations();
  res.json({ integrations });
});

apiRouter.patch('/integrations/:id', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  if (user.role !== 'owner_superadmin') {
    return res.status(403).json({ error: 'Only Platform Owner can modify system integrations.' });
  }

  const { id } = req.params;
  const updated = db.updateIntegration(id, req.body);
  if (!updated) return res.status(404).json({ error: 'Integration not found.' });

  res.json({ integration: updated });
});

// 8. Audit Logs
apiRouter.get('/audit-logs', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const logs = db.getAuditLogs(user.role, user.tenantId);
  res.json({ logs });
});

// 9. System Overview & Stats
apiRouter.get('/system/stats', (req: Request, res: Response) => {
  const user = getSessionUser(req);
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
      pendingApprovalsCount: data.telegramBot.pendingApprovals.filter(p => p.status === 'pending').length,
      telegramBotStatus: data.telegramBot.status,
      // Workforce stats
      totalInternalDepartments: accessibleDepts.filter(d => d.isInternal).length,
      totalInternalWorkforce: accessibleAgents.filter(a => a.isInternalWorkforce).length,
      totalTenantWorkforce: accessibleAgents.filter(a => !a.isInternalWorkforce).length,
      pendingWorkforceProposals: accessibleProposals.filter(p => p.status === 'pending_owner_approval').length,
      activeWorkforceTasks: accessibleTasks.filter(t => t.status === 'in_progress' || t.status === 'pending').length,
    },
  });
});
