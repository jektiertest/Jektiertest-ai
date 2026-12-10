import React, { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Sidebar, TabKey } from './components/Sidebar.tsx';
import type { ComplianceDocType } from './components/ComplianceModal.tsx';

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

// Code-split heavy route/tab modules for optimal initial bundle size and Core Web Vitals
const OverviewTab = lazy(() => import('./components/OverviewTab.tsx').then(m => ({ default: m.OverviewTab })));
const TenantsTab = lazy(() => import('./components/TenantsTab.tsx').then(m => ({ default: m.TenantsTab })));
const CommunicationTab = lazy(() => import('./components/CommunicationTab.tsx').then(m => ({ default: m.CommunicationTab })));
const WorkforceTab = lazy(() => import('./components/WorkforceTab.tsx').then(m => ({ default: m.WorkforceTab })));
const TelegramBotTab = lazy(() => import('./components/TelegramBotTab.tsx').then(m => ({ default: m.TelegramBotTab })));
const IntegrationsTab = lazy(() => import('./components/IntegrationsTab.tsx').then(m => ({ default: m.IntegrationsTab })));
const AuditLogsTab = lazy(() => import('./components/AuditLogsTab.tsx').then(m => ({ default: m.AuditLogsTab })));
const FinancialGuardTab = lazy(() => import('./components/FinancialGuardTab.tsx').then(m => ({ default: m.FinancialGuardTab })));
const WorkspaceHubTab = lazy(() => import('./components/WorkspaceHubTab.tsx').then(m => ({ default: m.WorkspaceHubTab })));
const GoogleMapsFleetTab = lazy(() => import('./components/GoogleMapsFleetTab.tsx').then(m => ({ default: m.GoogleMapsFleetTab })));

const CreateTenantModal = lazy(() => import('./components/CreateTenantModal.tsx').then(m => ({ default: m.CreateTenantModal })));
const CreateChannelModal = lazy(() => import('./components/CreateChannelModal.tsx').then(m => ({ default: m.CreateChannelModal })));
const CreateAgentModal = lazy(() => import('./components/CreateAgentModal.tsx').then(m => ({ default: m.CreateAgentModal })));
const ComplianceModal = lazy(() => import('./components/ComplianceModal.tsx').then(m => ({ default: m.ComplianceModal })));

function TabLoadingFallback() {
  return (
    <div className="h-80 flex items-center justify-center" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-slate-500 font-mono text-xs">
        <div className="w-5 h-5 border-2 border-[#648BFF] border-t-transparent rounded-full animate-spin" />
        <span>Loading workspace module...</span>
      </div>
    </div>
  );
}

function AppContent() {
  const { t } = useLanguage();
  const { activePersona, getAuthHeaders } = useAuth();

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
  const [complianceDoc, setComplianceDoc] = useState<ComplianceDocType>(null);

  // Essential storage / cookie notice
  const [cookieConsentDismissed, setCookieConsentDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('jektier_cookie_ack') === '1';
    } catch {
      return false;
    }
  });

  // Google Maps Quota Defense state
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Reload data whenever active persona / tenant headers change
  const reloadData = useCallback(async () => {
    setLoadError(null);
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
      } else {
        setTelegramConfig(null);
      }
    } catch (err: any) {
      console.error('Error loading JEKTIER AI state:', err);
      setLoadError(err?.message || 'Unable to synchronize workspace data.');
    } finally {
      setLoading(false);
    }
  }, [activePersona, getAuthHeaders]);

  useEffect(() => {
    reloadData();
  }, [reloadData]);

  // Action Handlers
  const handleCreateTenant = useCallback(async (tenantData: Partial<Tenant>) => {
    const headers = getAuthHeaders();
    await api.createTenant(tenantData, headers);
    await reloadData();
  }, [getAuthHeaders, reloadData]);

  const handleUpdateTenant = useCallback(async (id: string, updates: Partial<Tenant>) => {
    const headers = getAuthHeaders();
    await api.updateTenant(id, updates, headers);
    await reloadData();
  }, [getAuthHeaders, reloadData]);

  const handleCreateChannel = useCallback(async (channelData: Partial<CommunicationChannel>) => {
    const headers = getAuthHeaders();
    await api.createChannel(channelData, headers);
    await reloadData();
  }, [getAuthHeaders, reloadData]);

  const handleDeleteChannel = useCallback(async (id: string) => {
    const headers = getAuthHeaders();
    await api.deleteChannel(id, headers);
    await reloadData();
  }, [getAuthHeaders, reloadData]);

  const handlePingChannel = useCallback(async (id: string) => {
    const headers = getAuthHeaders();
    return api.pingChannel(id, headers);
  }, [getAuthHeaders]);

  const handleCreateAgent = useCallback(async (agentData: Partial<AIAgent>) => {
    const headers = getAuthHeaders();
    await api.createAgent(agentData, headers);
    await reloadData();
  }, [getAuthHeaders, reloadData]);

  const handleExecuteAgent = useCallback(async (agentId: string, prompt: string) => {
    const headers = getAuthHeaders();
    const result = await api.executeAgent(agentId, prompt, headers);
    await reloadData();
    return result;
  }, [getAuthHeaders, reloadData]);

  const handlePlanGMDirective = useCallback(async (directive: string, tenantId?: string) => {
    const headers = getAuthHeaders();
    const result = await api.planGMDirective(directive, headers, tenantId);
    await reloadData();
    return result;
  }, [getAuthHeaders, reloadData]);

  const handleDelegateTask = useCallback(async (taskId: string, payload: { targetAgentId?: string; instructions?: string }) => {
    const headers = getAuthHeaders();
    const result = await api.delegateTask(taskId, payload, headers);
    await reloadData();
    return result;
  }, [getAuthHeaders, reloadData]);

  const handleResolveProposal = useCallback(async (id: string, action: 'approved' | 'rejected') => {
    const headers = getAuthHeaders();
    await api.resolveWorkforceProposal(id, action, headers);
    await reloadData();
  }, [getAuthHeaders, reloadData]);

  const handleSubmitProposal = useCallback(async (payload: Partial<WorkforceProposal>) => {
    const headers = getAuthHeaders();
    await api.createWorkforceProposal(payload, headers);
    await reloadData();
  }, [getAuthHeaders, reloadData]);

  const handleUpdateTelegramConfig = useCallback(async (updates: Partial<TelegramBotConfig>) => {
    const headers = getAuthHeaders();
    const updated = await api.updateTelegramConfig(updates, headers);
    setTelegramConfig(updated);
  }, [getAuthHeaders]);

  const handleSendTelegramTestCommand = useCallback(async (command: string, senderChatId: string) => {
    const headers = getAuthHeaders();
    return api.sendTelegramTestCommand(command, senderChatId, headers);
  }, [getAuthHeaders]);

  const handleResolveApproval = useCallback(async (id: string, action: 'approved' | 'rejected') => {
    const headers = getAuthHeaders();
    await api.resolveApproval(id, action, headers);
    await reloadData();
  }, [getAuthHeaders, reloadData]);

  const handleUpdateIntegration = useCallback(async (id: string, updates: Partial<Integration>) => {
    const headers = getAuthHeaders();
    await api.updateIntegration(id, updates, headers);
    await reloadData();
  }, [getAuthHeaders, reloadData]);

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

  const pendingApprovalsCount = useMemo(
    () =>
      (telegramConfig?.pendingApprovals.filter(p => p.status === 'pending').length || 0) +
      proposals.filter(p => p.status === 'pending_owner_approval').length,
    [telegramConfig, proposals]
  );

  const handleAcknowledgeCookies = () => {
    setCookieConsentDismissed(true);
    try {
      localStorage.setItem('jektier_cookie_ack', '1');
    } catch {
      // Ignore storage quota issues
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/60 dark:bg-[#090D18] text-slate-900 dark:text-[#F4F7FC] flex flex-col font-sans transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-50 focus:px-3 focus:py-2 focus:rounded-lg focus:bg-[#648BFF] focus:text-white focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Google Maps Platform Client Quota Defense Banner */}
      {gmpQuotaExceeded && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-between"
        >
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
            type="button"
            onClick={() => setGmpQuotaExceeded(false)}
            aria-label="Dismiss quota warning"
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
        onToggleMobileMenu={() => setMobileMenuOpen(prev => !prev)}
        isMobileMenuOpen={mobileMenuOpen}
      />

      {/* Main Body Area */}
      <div className="flex-1 flex max-w-[1720px] w-full mx-auto min-w-0">
        {/* Responsive Sidebar (Desktop rail + Mobile drawer) */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          pendingApprovalsCount={pendingApprovalsCount}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Viewport Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
            {loadError && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-500 text-xs flex items-center justify-between gap-3"
              >
                <span>{loadError}</span>
                <button
                  type="button"
                  onClick={reloadData}
                  className="px-2.5 py-1 rounded bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors cursor-pointer shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            {loading ? (
              <div className="h-96 flex items-center justify-center" role="status" aria-live="polite">
                <div className="flex items-center gap-3 text-slate-500 font-mono text-xs">
                  <div className="w-5 h-5 border-2 border-[#648BFF] border-t-transparent rounded-full animate-spin" />
                  <span>Synchronizing JEKTIER AI Workforce Engine...</span>
                </div>
              </div>
            ) : (
              <section aria-label={getTabTitle(activeTab)}>
                <Suspense fallback={<TabLoadingFallback />}>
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
                </Suspense>
              </section>
            )}
          </main>

          {/* Semantic Compliance Footer */}
          <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-200 dark:border-white/8 text-[11px] text-slate-500 dark:text-[#A8B4C8] flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="font-mono">
              <span>JEKTIER AI · Enterprise AI SaaS Platform</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setComplianceDoc('privacy')}
                className="hover:text-slate-900 dark:hover:text-white underline-offset-2 hover:underline cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setComplianceDoc('terms')}
                className="hover:text-slate-900 dark:hover:text-white underline-offset-2 hover:underline cursor-pointer"
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => setComplianceDoc('cookies')}
                className="hover:text-slate-900 dark:hover:text-white underline-offset-2 hover:underline cursor-pointer"
              >
                Cookie Preferences
              </button>
            </div>
          </footer>
        </div>
      </div>

      {/* Essential Storage & Cookie Consent Notice */}
      {!cookieConsentDismissed && (
        <aside
          aria-label="Cookie and storage notice"
          className="fixed bottom-3 end-3 z-40 max-w-sm p-3.5 rounded-xl bg-white dark:bg-[#111C32] border border-slate-200 dark:border-white/10 shadow-xl text-xs flex flex-col gap-2.5"
        >
          <p className="text-slate-600 dark:text-[#A8B4C8] leading-relaxed">
            JEKTIER AI uses strictly essential browser storage for language direction (RTL/LTR), theme, and workspace session preferences.
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setComplianceDoc('cookies')}
              className="px-2.5 py-1 text-[11px] text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Details
            </button>
            <button
              type="button"
              onClick={handleAcknowledgeCookies}
              className="px-3 py-1 text-[11px] font-semibold text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors cursor-pointer"
            >
              Accept Essential
            </button>
          </div>
        </aside>
      )}

      {/* Lazy-Loaded Modals */}
      <Suspense fallback={null}>
        {isTenantModalOpen && (
          <CreateTenantModal
            isOpen={isTenantModalOpen}
            onClose={() => setIsTenantModalOpen(false)}
            onSubmit={handleCreateTenant}
          />
        )}

        {isChannelModalOpen && (
          <CreateChannelModal
            isOpen={isChannelModalOpen}
            onClose={() => setIsChannelModalOpen(false)}
            onSubmit={handleCreateChannel}
          />
        )}

        {isAgentModalOpen && (
          <CreateAgentModal
            isOpen={isAgentModalOpen}
            onClose={() => setIsAgentModalOpen(false)}
            onSubmit={handleCreateAgent}
          />
        )}

        {complianceDoc && (
          <ComplianceModal docType={complianceDoc} onClose={() => setComplianceDoc(null)} />
        )}
      </Suspense>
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
