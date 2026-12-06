import {
  Tenant,
  User,
  CommunicationChannel,
  AIAgent,
  Department,
  WorkforceTask,
  WorkforceProposal,
  AgentExecution,
  TelegramBotConfig,
  Integration,
  AuditLog,
  SystemStats,
} from '../types/index.ts';

export async function fetchSystemStats(headers: Record<string, string>): Promise<SystemStats> {
  const res = await fetch('/api/system/stats', { headers });
  if (!res.ok) throw new Error('Failed to fetch system stats');
  return res.json();
}

export async function fetchTenants(headers: Record<string, string>): Promise<Tenant[]> {
  const res = await fetch('/api/tenants', { headers });
  if (!res.ok) throw new Error('Failed to fetch tenants');
  const data = await res.json();
  return data.tenants;
}

export async function createTenant(payload: Partial<Tenant>, headers: Record<string, string>): Promise<Tenant> {
  const res = await fetch('/api/tenants', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create tenant');
  }
  const data = await res.json();
  return data.tenant;
}

export async function updateTenant(id: string, payload: Partial<Tenant>, headers: Record<string, string>): Promise<Tenant> {
  const res = await fetch(`/api/tenants/${id}`, {
    method: 'PATCH',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update tenant');
  const data = await res.json();
  return data.tenant;
}

export async function fetchUsers(headers: Record<string, string>, tenantId?: string): Promise<User[]> {
  const url = tenantId ? `/api/users?tenantId=${tenantId}` : '/api/users';
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error('Failed to fetch users');
  const data = await res.json();
  return data.users;
}

export async function fetchChannels(headers: Record<string, string>, tenantId?: string): Promise<CommunicationChannel[]> {
  const url = tenantId ? `/api/channels?tenantId=${tenantId}` : '/api/channels';
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error('Failed to fetch channels');
  const data = await res.json();
  return data.channels;
}

export async function createChannel(payload: Partial<CommunicationChannel>, headers: Record<string, string>): Promise<CommunicationChannel> {
  const res = await fetch('/api/channels', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create channel');
  }
  const data = await res.json();
  return data.channel;
}

export async function updateChannel(id: string, payload: Partial<CommunicationChannel>, headers: Record<string, string>): Promise<CommunicationChannel> {
  const res = await fetch(`/api/channels/${id}`, {
    method: 'PATCH',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update channel');
  const data = await res.json();
  return data.channel;
}

export async function deleteChannel(id: string, headers: Record<string, string>): Promise<void> {
  const res = await fetch(`/api/channels/${id}`, {
    method: 'DELETE',
    headers,
  });
  if (!res.ok) throw new Error('Failed to delete channel');
}

export async function pingChannel(id: string, headers: Record<string, string>): Promise<{ message: string }> {
  const res = await fetch(`/api/channels/${id}/test-ping`, {
    method: 'POST',
    headers,
  });
  if (!res.ok) throw new Error('Failed to ping channel');
  return res.json();
}

// Workforce Departments
export async function fetchDepartments(headers: Record<string, string>, tenantId?: string): Promise<Department[]> {
  const url = tenantId ? `/api/workforce/departments?tenantId=${tenantId}` : '/api/workforce/departments';
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error('Failed to fetch departments');
  const data = await res.json();
  return data.departments;
}

export async function createDepartment(payload: Partial<Department>, headers: Record<string, string>): Promise<Department> {
  const res = await fetch('/api/workforce/departments', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create department');
  }
  const data = await res.json();
  return data.department;
}

// Workforce Tasks
export async function fetchWorkforceTasks(headers: Record<string, string>, tenantId?: string, departmentId?: string): Promise<WorkforceTask[]> {
  let url = '/api/workforce/tasks';
  const params = new URLSearchParams();
  if (tenantId) params.append('tenantId', tenantId);
  if (departmentId) params.append('departmentId', departmentId);
  const qs = params.toString();
  if (qs) url += `?${qs}`;

  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error('Failed to fetch workforce tasks');
  const data = await res.json();
  return data.tasks;
}

export async function createWorkforceTask(payload: Partial<WorkforceTask>, headers: Record<string, string>): Promise<WorkforceTask> {
  const res = await fetch('/api/workforce/tasks', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to assign task');
  }
  const data = await res.json();
  return data.task;
}

export async function delegateTask(
  taskId: string,
  payload: { targetAgentId?: string; instructions?: string },
  headers: Record<string, string>
): Promise<{ task: WorkforceTask; executionResult: any }> {
  const res = await fetch(`/api/workforce/tasks/${taskId}/delegate`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to execute delegation');
  }
  return res.json();
}

export async function planGMDirective(
  directive: string,
  headers: Record<string, string>,
  tenantId?: string
): Promise<{ plan: any; createdTasks: WorkforceTask[] }> {
  const res = await fetch('/api/workforce/gm/plan', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ directive, tenantId }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'General Manager directive planning failed');
  }
  return res.json();
}

// Workforce HR Proposals
export async function fetchWorkforceProposals(headers: Record<string, string>, tenantId?: string): Promise<WorkforceProposal[]> {
  const url = tenantId ? `/api/workforce/proposals?tenantId=${tenantId}` : '/api/workforce/proposals';
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error('Failed to fetch workforce proposals');
  const data = await res.json();
  return data.proposals;
}

export async function createWorkforceProposal(payload: Partial<WorkforceProposal>, headers: Record<string, string>): Promise<WorkforceProposal> {
  const res = await fetch('/api/workforce/proposals', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to submit proposal');
  }
  const data = await res.json();
  return data.proposal;
}

export async function resolveWorkforceProposal(id: string, action: 'approved' | 'rejected', headers: Record<string, string>): Promise<WorkforceProposal> {
  const res = await fetch(`/api/workforce/proposals/${id}/resolve`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to resolve proposal');
  }
  const data = await res.json();
  return data.proposal;
}

// AI Agents
export async function fetchAgents(headers: Record<string, string>, tenantId?: string, departmentId?: string): Promise<AIAgent[]> {
  let url = '/api/agents';
  const params = new URLSearchParams();
  if (tenantId) params.append('tenantId', tenantId);
  if (departmentId) params.append('departmentId', departmentId);
  const qs = params.toString();
  if (qs) url += `?${qs}`;

  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error('Failed to fetch agents');
  const data = await res.json();
  return data.agents;
}

export async function createAgent(payload: Partial<AIAgent>, headers: Record<string, string>): Promise<AIAgent> {
  const res = await fetch('/api/agents', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create agent');
  }
  const data = await res.json();
  return data.agent;
}

export async function updateAgent(id: string, payload: Partial<AIAgent>, headers: Record<string, string>): Promise<AIAgent> {
  const res = await fetch(`/api/agents/${id}`, {
    method: 'PATCH',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update agent');
  const data = await res.json();
  return data.agent;
}

export async function executeAgent(agentId: string, inputPrompt: string, headers: Record<string, string>): Promise<{ execution: AgentExecution; isSimulated: boolean }> {
  const res = await fetch(`/api/agents/${agentId}/execute`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ inputPrompt }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to execute agent');
  }
  return res.json();
}

export async function fetchExecutions(headers: Record<string, string>, agentId?: string): Promise<AgentExecution[]> {
  const url = agentId ? `/api/agents/executions?agentId=${agentId}` : '/api/agents/executions';
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error('Failed to fetch executions');
  const data = await res.json();
  return data.executions;
}

// Telegram
export async function fetchTelegramConfig(headers: Record<string, string>): Promise<TelegramBotConfig> {
  const res = await fetch('/api/telegram/config', { headers });
  if (!res.ok) throw new Error('Failed to fetch Telegram config');
  const data = await res.json();
  return data.config;
}

export async function updateTelegramConfig(payload: Partial<TelegramBotConfig>, headers: Record<string, string>): Promise<TelegramBotConfig> {
  const res = await fetch('/api/telegram/config', {
    method: 'PATCH',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update Telegram config');
  const data = await res.json();
  return data.config;
}

export async function sendTelegramTestCommand(command: string, senderChatId: string, headers: Record<string, string>): Promise<{ success: boolean; response: string; authorized: boolean }> {
  const res = await fetch('/api/telegram/test-command', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ command, senderChatId }),
  });
  if (!res.ok) throw new Error('Command execution failed');
  return res.json();
}

export async function resolveApproval(id: string, action: 'approved' | 'rejected', headers: Record<string, string>): Promise<void> {
  const res = await fetch(`/api/telegram/approval/${id}`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action }),
  });
  if (!res.ok) throw new Error('Failed to resolve approval');
}

// Integrations
export async function fetchIntegrations(headers: Record<string, string>): Promise<Integration[]> {
  const res = await fetch('/api/integrations', { headers });
  if (!res.ok) throw new Error('Failed to fetch integrations');
  const data = await res.json();
  return data.integrations;
}

export async function updateIntegration(id: string, payload: Partial<Integration>, headers: Record<string, string>): Promise<Integration> {
  const res = await fetch(`/api/integrations/${id}`, {
    method: 'PATCH',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update integration');
  const data = await res.json();
  return data.integration;
}

// Audit Logs
export async function fetchAuditLogs(headers: Record<string, string>): Promise<AuditLog[]> {
  const res = await fetch('/api/audit-logs', { headers });
  if (!res.ok) throw new Error('Failed to fetch audit logs');
  const data = await res.json();
  return data.logs;
}
