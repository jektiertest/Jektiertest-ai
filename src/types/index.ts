export type Role = 'owner_superadmin' | 'company_admin' | 'manager' | 'employee' | 'support_agent' | 'readonly';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  industry: string;
  country: string;
  status: 'active' | 'suspended' | 'provisioning';
  tier: 'Enterprise' | 'Scale' | 'Starter' | 'Free Sandbox';
  adminEmail: string;
  createdAt: string;
  monthlyAiRuns: number;
  maxAiRunsQuota: number;
  activeAgentsCount: number;
  contactChannelsCount: number;
  notes?: string;
}

export interface User {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: Role;
  status: 'active' | 'invited' | 'suspended';
  avatar?: string;
  department?: string;
  lastActive: string;
}

export interface CommunicationChannel {
  id: string;
  tenantId: string;
  channelType: 'whatsapp' | 'telegram' | 'messenger' | 'facebook' | 'instagram' | 'email' | 'phone' | 'website' | 'youtube' | 'tiktok' | 'linkedin' | 'custom';
  channelName: string;
  contactValue: string;
  displayLabel: string;
  icon: string;
  visibility: 'public' | 'internal' | 'archived';
  displayOrder: number;
  configurationStatus: 'not_configured' | 'link_configured' | 'auth_required' | 'connected' | 'connection_error';
  isApiIntegrated: boolean;
  apiProvider?: string;
  webhookUrl?: string;
  lastPing?: string;
  notes?: string;
}

export type HierarchyLevel = 'general_manager' | 'department_director' | 'team_lead' | 'specialist_agent';

export interface AIAgent {
  id: string;
  tenantId: string;
  name: string;
  type: 'customer_support' | 'sales_lead' | 'appointment' | 'operations' | 'research' | 'marketing' | 'reporting' | 'internal_assistant' | 'general_management' | 'hr_workforce' | 'agent_engineering' | 'platform_engineering' | 'finance_guard' | 'security_compliance';
  description: string;
  responsibilities: string[];
  systemPrompt: string;
  status: 'active' | 'standby' | 'paused' | 'error';
  permissionLevel: 'read' | 'execute' | 'admin_required';
  tools: string[];
  executionCount: number;
  lastRunAt: string | null;
  humanEscalationPolicy: 'always_escalate_sensitive' | 'escalate_on_negative_sentiment' | 'auto_approve_routine';
  modelTarget: string;

  // Hierarchical Workforce Attributes
  departmentId?: string;
  departmentName?: string;
  hierarchyLevel?: HierarchyLevel;
  reportsToAgentId?: string | null;
  reportsToName?: string | null;
  assignedTeam?: string | null;
  skills?: string[];
  kpiMetrics?: {
    tasksCompleted: number;
    avgLatencyMs: number;
    successRate: number;
    satisfactionRating: number;
  };
  isInternalWorkforce?: boolean;
}

export interface Department {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  description: string;
  icon: string;
  directorAgentId: string;
  directorName: string;
  directorRole: string;
  specialistAgentIds: string[];
  teams: {
    id: string;
    name: string;
    leadAgentId?: string;
    description: string;
    agentIds: string[];
  }[];
  activeTasksCount: number;
  completedTasksCount: number;
  healthStatus: 'optimal' | 'warning' | 'needs_attention';
  performanceScore: number; // e.g. 98.4
  isInternal: boolean;
}

export interface WorkforceTask {
  id: string;
  tenantId: string;
  title: string;
  description: string;
  assignedByAgentId: string;
  assignedByName: string;
  assignedToAgentId: string;
  assignedToName: string;
  departmentId: string;
  departmentName: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in_progress' | 'completed' | 'escalated' | 'failed';
  requiresOwnerApproval: boolean;
  ownerApproved: boolean;
  createdAt: string;
  completedAt?: string | null;
  inputData?: string;
  resultData?: string | null;
  delegationChain: string[]; // ['Founder / Owner', 'AI General Manager', 'Customer Support Director', 'Roadside Triage Specialist']
}

export interface WorkforceProposal {
  id: string;
  tenantId: string;
  roleTitle: string;
  departmentId: string;
  departmentName: string;
  reasonForNeed: string;
  suggestedResponsibilities: string[];
  suggestedTools: string[];
  workloadJustification: string;
  status: 'pending_owner_approval' | 'approved' | 'rejected';
  proposedAt: string;
  approvedAt?: string | null;
  isInternal: boolean;
}

export interface AgentExecution {
  id: string;
  agentId: string;
  agentName: string;
  tenantId: string;
  timestamp: string;
  inputPrompt: string;
  outputResult: string;
  status: 'success' | 'escalated' | 'failed';
  tokensUsed: number;
  latencyMs: number;
  escalatedTo?: string;
}

export interface TelegramBotConfig {
  isEnabled: boolean;
  botUsername: string;
  isTokenConfigured: boolean;
  maskedToken: string;
  ownerChatIdAllowlist: string[];
  webhookUrl: string;
  lastHeartbeat: string;
  status: 'offline' | 'listening' | 'error';
  totalAlertsSent: number;
  pendingApprovals: {
    id: string;
    action: string;
    targetTenant: string;
    requestedBy: string;
    requestedAt: string;
    status: 'pending' | 'approved' | 'rejected';
    riskLevel: 'high' | 'critical' | 'moderate';
  }[];
}

export interface Integration {
  id: string;
  name: string;
  category: 'ai_models' | 'messaging' | 'storage' | 'crm' | 'auth' | 'webhooks';
  status: 'planned' | 'not_configured' | 'auth_required' | 'connected' | 'error';
  freeTierCompatible: boolean;
  description: string;
  credentialsSet: boolean;
  lastSync: string | null;
  documentationUrl: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  actorEmail: string;
  actorRole: string;
  tenantId: string;
  tenantName: string;
  action: string;
  category: 'auth' | 'agent' | 'tenant' | 'security' | 'comm' | 'billing_guard' | 'workforce';
  severity: 'info' | 'warning' | 'critical';
  details: string;
}

export interface SystemStats {
  systemSettings: {
    platformName: string;
    ownerEmail: string;
    maintenanceMode: boolean;
    freeTierStrictEnforcement: boolean;
    freeMonthlyTokensUsed: number;
    freeMonthlyTokensLimit: number;
    defaultLocale: string;
    allowSelfRegistration: boolean;
  };
  stats: {
    totalTenants: number;
    activeAgents: number;
    totalChannels: number;
    totalExecutions: number;
    freeTierEnforcement: boolean;
    freeMonthlyTokensUsed: number;
    freeMonthlyTokensLimit: number;
    pendingApprovalsCount: number;
    telegramBotStatus: string;
    // Workforce stats
    totalInternalDepartments?: number;
    totalInternalWorkforce?: number;
    totalTenantWorkforce?: number;
    pendingWorkforceProposals?: number;
    activeWorkforceTasks?: number;
  };
}

export type SupportedLanguage = 'en' | 'ar' | 'it' | 'de' | 'pl' | 'cs';
export type WorkforceEnvironment = 'internal_hq' | 'tenant_client';
