import React, { useState, useEffect, useCallback } from 'react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Sidebar, TabKey } from './components/Sidebar.tsx';
import { OverviewTab } from './components/OverviewTab.tsx';
import { TenantsTab } from './components/TenantsTab.tsx';
import { CommunicationTab } from './components/CommunicationTab.tsx';
import { WorkforceTab } from './components/WorkforceTab.tsx';
import { TelegramBotTab } from './components/TelegramBotTab.tsx';
import { IntegrationsTab } from './components/IntegrationsTab.tsx';
import { AuditLogsTab } from './components/AuditLogsTab.tsx';
import { FinancialGuardTab } from './components/FinancialGuardTab.tsx';
import { CreateTenantModal } from './components/CreateTenantModal.tsx';
import { CreateChannelModal } from './components/CreateChannelModal.tsx';
import { CreateAgentModal } from './components/CreateAgentModal.tsx';
import { WorkspaceHubTab } from './components/WorkspaceHubTab.tsx';
import { GoogleMapsFleetTab } from './components/GoogleMapsFleetTab.tsx';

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
} from './types/index.ts';

import * as api from './services/api.ts';

function AppContent() {
  const { t } = useLanguage();
  const { activePersona, getAuthHeaders, isOwnerSuperAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);

  // Data state
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [channels, setChannels] = useState<CommunicationChannel[]>([]);
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [tasks, setTasks] = useState<WorkforceTask[]>([]);
  const [proposals, setProposals] = useState<WorkforceProposal[]>([]);
  const [executions, setExecutions] = useState<AgentExecution[]>([]);
  const [telegramConfig, setTelegramConfig] = useState<TelegramBotConfig | null>(null);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Modals
  const [isTenantModalOpen, setIsTenantModalOpen] = useState(false);
  const [isChannelModalOpen, setIsChannelModalOpen] = useState(false);
  const [isAgentModalOpen, setIsAgentModalOpen] = useState(false);

  // Google Maps Quota Defense state
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Reload data whenever active persona / tenant headers change
  const reloadData = useCallback(async () => {
    try {
      const headers = getAuthHeaders();
      const [
        fetchedStats,
        fetchedTenants,
        fetchedUsers,
        fetchedChannels,
        fetchedAgents,
        fetchedDepartments,
        fetchedTasks,
        fetchedProposals,
        fetchedExecutions,
        fetchedIntegrations,
        fetchedLogs,
      ] = await Promise.all([
        api.fetchSystemStats(headers).catch(() => null),
        api.fetchTenants(headers).catch(() => []),
        api.fetchUsers(headers).catch(() => []),
        api.fetchChannels(headers).catch(() => []),
        api.fetchAgents(headers).catch(() => []),
        api.fetchDepartments(headers).catch(() => []),
        api.fetchWorkforceTasks(headers).catch(() => []),
        api.fetchWorkforceProposals(headers).catch(() => []),
        api.fetchExecutions(headers).catch(() => []),
        api.fetchIntegrations(headers).catch(() => []),
        api.fetchAuditLogs(headers).catch(() => []),
      ]);

      if (fetchedStats) setStats(fetchedStats);
      setTenants(fetchedTenants);
      setUsers(fetchedUsers);
      setChannels(fetchedChannels);
      setAgents(fetchedAgents);
      setDepartments(fetchedDepartments);
      setTasks(fetchedTasks);
      setProposals(fetchedProposals);
      setExecutions(fetchedExecutions);
      setIntegrations(fetchedIntegrations);
      setAuditLogs(fetchedLogs);

      if (activePersona.role === 'owner_superadmin') {
        const tgConfig = await api.fetchTelegramConfig(headers).catch(() => null);
        if (tgConfig) setTelegramConfig(tgConfig);
      }
    } catch (err) {
      console.error('Error loading JEKTIER AI state:', err);
    } finally {
      setLoading(false);
    }
  }, [activePersona, getAuthHeaders]);

  useEffect(() => {
    reloadData();
  }, [reloadData]);

  // Action Handlers
  const handleCreateTenant = async (tenantData: Partial<Tenant>) => {
    const headers = getAuthHeaders();
    await api.createTenant(tenantData, headers);
    await reloadData();
  };

  const handleUpdateTenant = async (id: string, updates: Partial<Tenant>) => {
    const headers = getAuthHeaders();
    await api.updateTenant(id, updates, headers);
    await reloadData();
  };

  const handleCreateChannel = async (channelData: Partial<CommunicationChannel>) => {
    const headers = getAuthHeaders();
    await api.createChannel(channelData, headers);
    await reloadData();
  };

  const handleDeleteChannel = async (id: string) => {
    const headers = getAuthHeaders();
    await api.deleteChannel(id, headers);
    await reloadData();
  };

  const handlePingChannel = async (id: string) => {
    const headers = getAuthHeaders();
    return api.pingChannel(id, headers);
  };

  const handleCreateAgent = async (agentData: Partial<AIAgent>) => {
    const headers = getAuthHeaders();
    await api.createAgent(agentData, headers);
    await reloadData();
  };

  const handleExecuteAgent = async (agentId: string, prompt: string) => {
    const headers = getAuthHeaders();
    const result = await api.executeAgent(agentId, prompt, headers);
    await reloadData();
    return result;
  };

  const handlePlanGMDirective = async (directive: string, tenantId?: string) => {
    const headers = getAuthHeaders();
    const result = await api.planGMDirective(directive, headers, tenantId);
    await reloadData();
    return result;
  };

  const handleDelegateTask = async (taskId: string, payload: { targetAgentId?: string; instructions?: string }) => {
    const headers = getAuthHeaders();
    const result = await api.delegateTask(taskId, payload, headers);
    await reloadData();
    return result;
  };

  const handleResolveProposal = async (id: string, action: 'approved' | 'rejected') => {
    const headers = getAuthHeaders();
    await api.resolveWorkforceProposal(id, action, headers);
    await reloadData();
  };

  const handleSubmitProposal = async (payload: Partial<WorkforceProposal>) => {
    const headers = getAuthHeaders();
    await api.createWorkforceProposal(payload, headers);
    await reloadData();
  };

  const handleUpdateTelegramConfig = async (updates: Partial<TelegramBotConfig>) => {
    const headers = getAuthHeaders();
    const updated = await api.updateTelegramConfig(updates, headers);
    setTelegramConfig(updated);
  };

  const handleSendTelegramTestCommand = async (command: string, senderChatId: string) => {
    const headers = getAuthHeaders();
    return api.sendTelegramTestCommand(command, senderChatId, headers);
  };

  const handleResolveApproval = async (id: string, action: 'approved' | 'rejected') => {
    const headers = getAuthHeaders();
    await api.resolveApproval(id, action, headers);
    await reloadData();
  };

  const handleUpdateIntegration = async (id: string, updates: Partial<Integration>) => {
    const headers = getAuthHeaders();
    await api.updateIntegration(id, updates, headers);
    await reloadData();
  };

  const getTabTitle = (tab: TabKey) => {
    switch (tab) {
      case 'overview': return t.navOverview;
      case 'tenants': return t.navTenants;
      case 'communication': return t.navCommunication;
      case 'agents': return t.navWorkforce;
      case 'workspace': return t.navWorkspace;
      case 'maps': return t.navMaps;
      case 'telegram': return t.navTelegram;
      case 'integrations': return t.navIntegrations;
      case 'audit': return t.navAudit;
      case 'financial_guard': return t.navFinancialGuard;
    }
  };

  const pendingApprovalsCount =
    (telegramConfig?.pendingApprovals.filter(p => p.status === 'pending').length || 0) +
    proposals.filter(p => p.status === 'pending_owner_approval').length;

  return (
    <div className="min-h-screen bg-slate-100/60 dark:bg-[#090D18] text-slate-900 dark:text-[#F4F7FC] flex flex-col font-sans transition-colors duration-200">
      {/* Google Maps Platform Client Quota Defense Banner */}
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-between">
          <span className="mx-auto">
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
          <button
            onClick={() => setGmpQuotaExceeded(false)}
            className="text-amber-800 hover:text-amber-950 text-xs font-bold px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* 3-Zone Top Navigation Bar */}
      <Navbar
        activeTabTitle={getTabTitle(activeTab)}
        onOpenNewCompanyModal={() => setIsTenantModalOpen(true)}
      />

      {/* Main Body Area */}
      <div className="flex-1 flex max-w-[1720px] w-full mx-auto">
        {/* Collapsible Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          pendingApprovalsCount={pendingApprovalsCount}
        />

        {/* Viewport Content */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-full">
          {loading ? (
            <div className="h-96 flex items-center justify-center">
              <div className="flex items-center gap-3 text-slate-500 font-mono text-xs">
                <div className="w-5 h-5 border-2 border-[#648BFF] border-t-transparent rounded-full animate-spin" />
                <span>Synchronizing JEKTIER AI Workforce Engine...</span>
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewTab
                  stats={stats}
                  tenants={tenants}
                  agents={agents}
                  executions={executions}
                  onNavigate={setActiveTab}
                  onOpenNewCompany={() => setIsTenantModalOpen(true)}
                />
              )}

              {activeTab === 'tenants' && (
                <TenantsTab
                  tenants={tenants}
                  users={users}
                  onOpenCreateModal={() => setIsTenantModalOpen(true)}
                  onUpdateTenant={handleUpdateTenant}
                />
              )}

              {activeTab === 'communication' && (
                <CommunicationTab
                  channels={channels}
                  onOpenCreateModal={() => setIsChannelModalOpen(true)}
                  onDeleteChannel={handleDeleteChannel}
                  onPingChannel={handlePingChannel}
                />
              )}

              {activeTab === 'agents' && (
                <WorkforceTab
                  departments={departments}
                  agents={agents}
                  tasks={tasks}
                  proposals={proposals}
                  executions={executions}
                  tenants={tenants}
                  onOpenCreateAgentModal={() => setIsAgentModalOpen(true)}
                  onExecuteAgent={handleExecuteAgent}
                  onPlanGMDirective={handlePlanGMDirective}
                  onDelegateTask={handleDelegateTask}
                  onResolveProposal={handleResolveProposal}
                  onSubmitProposal={handleSubmitProposal}
                />
              )}

              {activeTab === 'workspace' && (
                <WorkspaceHubTab currentTenantId={activePersona.tenantId} />
              )}

              {activeTab === 'maps' && (
                <GoogleMapsFleetTab />
              )}

              {activeTab === 'telegram' && telegramConfig && (
                <TelegramBotTab
                  config={telegramConfig}
                  onUpdateConfig={handleUpdateTelegramConfig}
                  onSendTestCommand={handleSendTelegramTestCommand}
                  onResolveApproval={handleResolveApproval}
                />
              )}

              {activeTab === 'integrations' && (
                <IntegrationsTab
                  integrations={integrations}
                  onUpdateIntegration={handleUpdateIntegration}
                />
              )}

              {activeTab === 'audit' && (
                <AuditLogsTab logs={auditLogs} />
              )}

              {activeTab === 'financial_guard' && (
                <FinancialGuardTab stats={stats} />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      <CreateTenantModal
        isOpen={isTenantModalOpen}
        onClose={() => setIsTenantModalOpen(false)}
        onSubmit={handleCreateTenant}
      />

      <CreateChannelModal
        isOpen={isChannelModalOpen}
        onClose={() => setIsChannelModalOpen(false)}
        onSubmit={handleCreateChannel}
      />

      <CreateAgentModal
        isOpen={isAgentModalOpen}
        onClose={() => setIsAgentModalOpen(false)}
        onSubmit={handleCreateAgent}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
