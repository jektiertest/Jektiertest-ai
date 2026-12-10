import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import {
  Department,
  AIAgent,
  WorkforceTask,
  WorkforceProposal,
  AgentExecution,
  Tenant,
  WorkforceEnvironment,
} from '../types/index.ts';
import {
  Crown,
  Users,
  Cpu,
  Code2,
  Zap,
  Megaphone,
  Briefcase,
  Headphones,
  Coins,
  Search,
  ShieldAlert,
  Play,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  Plus,
  ArrowRight,
  Sparkles,
  Layers,
  ChevronRight,
  Activity,
  FileCheck2,
  UserPlus,
  Send,
  Terminal,
  Filter,
} from 'lucide-react';

interface WorkforceTabProps {
  departments: Department[];
  agents: AIAgent[];
  tasks: WorkforceTask[];
  proposals: WorkforceProposal[];
  executions: AgentExecution[];
  tenants: Tenant[];
  onOpenCreateAgentModal: () => void;
  onExecuteAgent: (agentId: string, prompt: string) => Promise<{ execution: AgentExecution; isSimulated: boolean }>;
  onPlanGMDirective: (directive: string, tenantId?: string) => Promise<{ plan: any; createdTasks: WorkforceTask[] }>;
  onDelegateTask: (taskId: string, payload: { targetAgentId?: string; instructions?: string }) => Promise<{ task: WorkforceTask; executionResult: any }>;
  onResolveProposal: (id: string, action: 'approved' | 'rejected') => Promise<void>;
  onSubmitProposal: (payload: Partial<WorkforceProposal>) => Promise<void>;
}

export const WorkforceTab: React.FC<WorkforceTabProps> = ({
  departments,
  agents,
  tasks,
  proposals,
  executions,
  tenants,
  onOpenCreateAgentModal,
  onExecuteAgent,
  onPlanGMDirective,
  onDelegateTask,
  onResolveProposal,
  onSubmitProposal,
}) => {
  const { t } = useLanguage();
  const { isOwnerSuperAdmin, currentTenantId, activePersona } = useAuth();

  // Top Environment: Internal HQ vs Tenant Workforce
  const [environment, setEnvironment] = useState<WorkforceEnvironment>(
    isOwnerSuperAdmin ? 'internal_hq' : 'tenant_client'
  );

  // For Tenant Workforce, select active company
  const [selectedTenantId, setSelectedTenantId] = useState<string>(
    isOwnerSuperAdmin
      ? (tenants.find(t => t.id !== 'tenant-root')?.id || 'tenant-aerofleet')
      : currentTenantId
  );

  // Active Subview
  const [viewMode, setViewMode] = useState<'hierarchy' | 'directory' | 'tasks' | 'hr_recruitment' | 'sandbox'>('hierarchy');

  // Selected Department for drill-down
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string | null>(null);

  // Selected Agent for detail drawer
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(agents[0]?.id || null);

  // GM Directive Planner State
  const [founderDirectiveInput, setFounderDirectiveInput] = useState('');
  const [isPlanningGM, setIsPlanningGM] = useState(false);
  const [latestGMPlan, setLatestGMPlan] = useState<any | null>(null);

  // Sandbox State
  const [sandboxPrompt, setSandboxPrompt] = useState('');
  const [isExecutingSandbox, setIsExecutingSandbox] = useState(false);

  // Task Delegation Modal / Runner State
  const [delegatingTaskId, setDelegatingTaskId] = useState<string | null>(null);
  const [delegationInstructions, setDelegationInstructions] = useState('');
  const [isExecutingDelegation, setIsExecutingDelegation] = useState(false);
  const [workforceError, setWorkforceError] = useState<string | null>(null);

  // Active target tenant filter
  const targetTenantId = environment === 'internal_hq' ? 'tenant-root' : selectedTenantId;

  // Filtered lists
  const currentDepartments = departments.filter(d => d.tenantId === targetTenantId);
  const currentAgents = agents.filter(a => a.tenantId === targetTenantId);
  const currentTasks = tasks.filter(t => t.tenantId === targetTenantId);
  const currentProposals = proposals.filter(p => p.tenantId === targetTenantId);

  const selectedDepartment = currentDepartments.find(d => d.id === selectedDepartmentId) || currentDepartments[0];
  const selectedAgent = currentAgents.find(a => a.id === selectedAgentId) || currentAgents[0];

  // Helper for department icon
  const getDeptIcon = (iconName: string) => {
    switch (iconName) {
      case 'Crown': return Crown;
      case 'Users': return Users;
      case 'Cpu': return Cpu;
      case 'Code2': return Code2;
      case 'Zap': return Zap;
      case 'Megaphone': return Megaphone;
      case 'Briefcase': return Briefcase;
      case 'Headphones': return Headphones;
      case 'Coins': return Coins;
      case 'Search': return Search;
      case 'ShieldAlert': return ShieldAlert;
      default: return Building2;
    }
  };

  const handlePlanGM = async () => {
    if (!founderDirectiveInput.trim()) return;
    setIsPlanningGM(true);
    setWorkforceError(null);
    try {
      const res = await onPlanGMDirective(founderDirectiveInput.trim(), targetTenantId);
      setLatestGMPlan(res.plan);
      setFounderDirectiveInput('');
    } catch (e: any) {
      setWorkforceError(`General Manager planning failed: ${e?.message || e}`);
    } finally {
      setIsPlanningGM(false);
    }
  };

  const handleExecuteDelegation = async (taskId: string, targetAgentId?: string) => {
    setIsExecutingDelegation(true);
    setWorkforceError(null);
    try {
      await onDelegateTask(taskId, {
        targetAgentId,
        instructions: delegationInstructions.trim() || undefined,
      });
      setDelegatingTaskId(null);
      setDelegationInstructions('');
    } catch (e: any) {
      setWorkforceError(`Delegation execution failed: ${e?.message || e}`);
    } finally {
      setIsExecutingDelegation(false);
    }
  };

  const handleExecuteSandbox = async () => {
    if (!selectedAgent || !sandboxPrompt.trim()) return;
    setIsExecutingSandbox(true);
    setWorkforceError(null);
    try {
      await onExecuteAgent(selectedAgent.id, sandboxPrompt.trim());
      setSandboxPrompt('');
    } catch (e: any) {
      setWorkforceError(`Execution failed: ${e?.message || e}`);
    } finally {
      setIsExecutingSandbox(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {workforceError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center justify-between gap-2"
        >
          <span>{workforceError}</span>
          <button
            type="button"
            onClick={() => setWorkforceError(null)}
            className="text-xs font-semibold underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
      {/* Top Section: Title & Master Environment Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold font-display text-slate-900 dark:text-[#F4F7FC]">
              {t.navWorkforce}
            </h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#648BFF]/10 text-[#648BFF] font-semibold">
              HIERARCHICAL OS
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-1">
            Hierarchical, owner-controlled AI workforce architecture with executive governance, autonomous departments, and delegation pipelines.
          </p>
        </div>

        {/* Top Environment Segmented Control: Internal HQ vs Tenant Workforces */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-200/70 dark:bg-[#111C32] rounded-xl border border-slate-200 dark:border-white/8 shrink-0 self-start lg:self-auto">
          {isOwnerSuperAdmin && (
            <button
              onClick={() => setEnvironment('internal_hq')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 ${
                environment === 'internal_hq'
                  ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm font-semibold'
                  : 'text-slate-600 dark:text-[#A8B4C8] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-amber-500" />
              <span>{t.internalWorkforceEnv}</span>
            </button>
          )}

          <button
            onClick={() => setEnvironment('tenant_client')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 ${
              environment === 'tenant_client'
                ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm font-semibold'
                : 'text-slate-600 dark:text-[#A8B4C8] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-[#20C9C3]" />
            <span>{t.tenantWorkforceEnv}</span>
          </button>
        </div>
      </div>

      {/* Sub-Header: Environment Context & Tenant Selector (if in Tenant mode) */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#648BFF]/10 text-[#648BFF] shrink-0">
            {environment === 'internal_hq' ? <Crown className="w-5 h-5 text-amber-500" /> : <Building2 className="w-5 h-5 text-[#20C9C3]" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-slate-900 dark:text-white">
                {environment === 'internal_hq' ? 'JEKTIER AI HQ Internal Operations' : tenants.find(t => t.id === selectedTenantId)?.name || 'Tenant Workforce'}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-[11px] font-mono text-emerald-500">
                {currentDepartments.length} Departments · {currentAgents.length} Agents
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-[#A8B4C8] mt-0.5">
              {environment === 'internal_hq'
                ? 'Executive authority led by AI General Manager Dr. Amira Rasheed reporting directly to the Founder.'
                : 'Isolated tenant organizational structure. Company administrators manage departments, specialists, and tasks independently.'}
            </p>
          </div>
        </div>

        {/* Tenant selector if in Tenant Client mode and user is Owner */}
        {environment === 'tenant_client' && isOwnerSuperAdmin && (
          <div className="flex items-center gap-2 text-xs shrink-0">
            <span className="text-slate-500">Partition:</span>
            <select
              value={selectedTenantId}
              onChange={e => setSelectedTenantId(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white font-medium"
            >
              {tenants.filter(t => t.id !== 'tenant-root').map(tenant => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} ({tenant.country})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Navigation Subtabs (Segmented Controls) */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#111C32] rounded-xl w-fit overflow-x-auto max-w-full">
        <button
          onClick={() => setViewMode('hierarchy')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
            viewMode === 'hierarchy'
              ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm font-semibold'
              : 'text-slate-600 dark:text-[#A8B4C8] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-[#648BFF]" />
          <span>{t.orgHierarchyView}</span>
        </button>

        <button
          onClick={() => setViewMode('directory')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
            viewMode === 'directory'
              ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm font-semibold'
              : 'text-slate-600 dark:text-[#A8B4C8] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5 text-[#20C9C3]" />
          <span>{t.workforceDirectoryView} ({currentAgents.length})</span>
        </button>

        <button
          onClick={() => setViewMode('tasks')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
            viewMode === 'tasks'
              ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm font-semibold'
              : 'text-slate-600 dark:text-[#A8B4C8] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Send className="w-3.5 h-3.5 text-purple-400" />
          <span>{t.taskDelegationView} ({currentTasks.length})</span>
        </button>

        <button
          onClick={() => setViewMode('hr_recruitment')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
            viewMode === 'hr_recruitment'
              ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm font-semibold'
              : 'text-slate-600 dark:text-[#A8B4C8] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5 text-amber-400" />
          <span>{t.hrRecruitmentView}</span>
          {currentProposals.filter(p => p.status === 'pending_owner_approval').length > 0 && (
            <span className="px-1.5 py-0.2 text-[10px] font-mono font-bold bg-amber-500 text-slate-950 rounded-full">
              {currentProposals.filter(p => p.status === 'pending_owner_approval').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setViewMode('sandbox')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
            viewMode === 'sandbox'
              ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm font-semibold'
              : 'text-slate-600 dark:text-[#A8B4C8] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          <span>Execution Sandbox</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* VIEW 1: ORGANIZATIONAL HIERARCHY & DEPARTMENTS TREE                      */}
      {/* ========================================================================= */}
      {viewMode === 'hierarchy' && (
        <div className="space-y-6">
          {/* Executive Hierarchy Header Card (Founder -> AI General Manager) */}
          {environment === 'internal_hq' && (
            <div className="p-6 rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-500/5 via-slate-50 to-blue-500/5 dark:from-amber-500/10 dark:via-[#111C32] dark:to-[#18243B] space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold text-lg shadow-sm">
                    👑
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        Platform Supreme Governance
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-xs text-slate-500">Ultimate Authority</span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                      JEKTIER AI Founder / Owner Super Admin
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-[#A8B4C8] mt-1 max-w-2xl">
                      Issues core strategic directives, approves all agent recruitments, sets financial zero-billing constraints, and controls security allowlists.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-[#090D18] border border-slate-200 dark:border-white/10 shrink-0 text-right rtl:text-left">
                  <span className="text-[10px] text-slate-400 font-mono block">Direct Report</span>
                  <span className="text-xs font-bold text-[#648BFF]">Dr. Amira Rasheed</span>
                  <span className="text-[10px] text-slate-500 block">AI General Manager</span>
                </div>
              </div>

              {/* Connecting Tree Visual */}
              <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                <span>Executive Command Pipeline: Active</span>
                <span>Direct Delegation to 11 Specialized Department Directors</span>
              </div>
            </div>
          )}

          {/* Department Cards Grid */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-[#F4F7FC]">
                  {environment === 'internal_hq' ? 'Headquarters Departmental Directors & Teams' : 'Tenant Operational Departments'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#A8B4C8]">
                  Each department features an AI Director, specialist agents, subordinate teams, and real-time SLA metrics.
                </p>
              </div>

              <button
                onClick={onOpenCreateAgentModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Deploy Agent</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentDepartments.map(dept => {
                const Icon = getDeptIcon(dept.icon);
                const deptAgents = currentAgents.filter(a => a.departmentId === dept.id);
                const isSelected = selectedDepartmentId === dept.id;

                return (
                  <div
                    key={dept.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedDepartmentId(dept.id)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedDepartmentId(dept.id);
                      }
                    }}
                    className={`p-5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between space-y-4 ${
                      isSelected
                        ? 'border-[#648BFF] bg-blue-50/20 dark:bg-[#18243B] shadow-md'
                        : 'border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    <div>
                      {/* Dept Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[#648BFF] shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <h3 className="font-bold text-xs text-slate-900 dark:text-[#F4F7FC]">
                              {dept.name}
                            </h3>
                            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase">
                              {dept.code}
                            </span>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          {dept.performanceScore}%
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-[#A8B4C8] mt-3 leading-relaxed line-clamp-2">
                        {dept.description}
                      </p>

                      {/* Director Card */}
                      <div className="mt-4 p-3 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                            Department Director
                          </span>
                          <span className="font-semibold text-xs text-slate-900 dark:text-white">
                            {dept.directorName}
                          </span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
                            {dept.directorRole}
                          </span>
                        </div>
                        <div className="text-right font-mono text-[11px] text-slate-500 shrink-0">
                          <span className="text-slate-900 dark:text-white font-bold block">{deptAgents.length}</span>
                          <span className="text-[10px]">Specialists</span>
                        </div>
                      </div>
                    </div>

                    {/* Footer SLA & Subteams */}
                    <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-500 dark:text-[#A8B4C8]">
                      <span>{dept.activeTasksCount} active tasks</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDepartmentId(dept.id);
                          setViewMode('directory');
                        }}
                        className="text-[#648BFF] hover:underline flex items-center gap-0.5 font-medium cursor-pointer"
                      >
                        <span>View Team</span>
                        <ChevronRight className="w-3 h-3 rtl:rotate-180" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: WORKFORCE SPECIALIST DIRECTORY                                   */}
      {/* ========================================================================= */}
      {viewMode === 'directory' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Directory List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Specialist Directory ({currentAgents.length})
              </span>
              <button
                onClick={onOpenCreateAgentModal}
                className="text-xs text-[#648BFF] hover:underline flex items-center gap-1 font-medium"
              >
                <Plus className="w-3 h-3" />
                <span>New Agent</span>
              </button>
            </div>

            <div className="space-y-2">
              {currentAgents.map(agent => {
                const isSelected = agent.id === selectedAgent?.id;
                return (
                  <div
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[#648BFF] bg-blue-50/30 dark:bg-[#18243B] shadow-sm'
                        : 'border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-slate-900 dark:text-[#F4F7FC]">
                          {agent.name}
                        </span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.2 rounded font-mono bg-purple-500/10 text-purple-600 dark:text-purple-400 uppercase">
                        {agent.hierarchyLevel || 'Specialist'}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-[#A8B4C8] mt-1 line-clamp-1">
                      {agent.departmentName || 'General Operations'}
                    </p>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>Tasks: {agent.executionCount}</span>
                      <span>{agent.modelTarget}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Agent Profile & Reporting Chain */}
          {selectedAgent && (
            <div className="lg:col-span-2 space-y-6">
              <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-6">
                {/* Agent Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        {selectedAgent.name}
                      </h2>
                      <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-emerald-500/10 text-emerald-500">
                        ACTIVE
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-0.5">
                      {selectedAgent.departmentName} · Hierarchy: <span className="font-mono text-[#648BFF]">{selectedAgent.hierarchyLevel}</span>
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setViewMode('sandbox');
                    }}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors shadow-sm flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Run in Sandbox</span>
                  </button>
                </div>

                {/* Reporting Chain Box (Section 3 Requirement) */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5 space-y-2">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                    Command & Reporting Chain
                  </span>
                  <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {selectedAgent.reportsToName || 'JEKTIER Founder (Owner Super Admin)'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0 rtl:rotate-180" />
                    <span className="font-mono text-[#648BFF] font-semibold">
                      {selectedAgent.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Direct executive reporting line. Reports status, SLA anomalies, and tool execution telemetry to superior officer.
                  </p>
                </div>

                {/* Responsibilities */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Defined Responsibilities
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-[#A8B4C8] list-disc list-inside">
                    {selectedAgent.responsibilities.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>

                {/* Tools & Permissions */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                      Authorized Tools
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {selectedAgent.tools.map((t, i) => (
                        <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-blue-500/10 text-[#648BFF]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                      Escalation Policy
                    </span>
                    <p className="text-xs font-mono text-amber-500">
                      {selectedAgent.humanEscalationPolicy}
                    </p>
                    <span className="text-[10px] text-slate-400 block mt-1">
                      No agent can modify its own permissions.
                    </span>
                  </div>
                </div>

                {/* System Prompt View */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    System Instructions & Identity
                  </h3>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-white/5 font-mono text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {selectedAgent.systemPrompt}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 3: TASK DELEGATION & AI GENERAL MANAGER PLANNER                      */}
      {/* ========================================================================= */}
      {viewMode === 'tasks' && (
        <div className="space-y-6">
          {/* General Manager Directive Planner Card (Requirement 2.A) */}
          {environment === 'internal_hq' && (
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#648BFF] to-[#20C9C3] flex items-center justify-center text-white font-bold text-sm">
                  GM
                </div>
                <div>
                  <h2 className="font-bold text-xs text-slate-900 dark:text-[#F4F7FC]">
                    AI General Manager Directive Orchestrator
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-[#A8B4C8]">
                    Dr. Amira Rasheed processes founder directives, formulates operational plans, and delegates tasks to Department Directors.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={founderDirectiveInput}
                  onChange={e => setFounderDirectiveInput(e.target.value)}
                  placeholder={t.founderDirectivePlaceholder}
                  className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
                />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                    <Sparkles className="w-3.5 h-3.5 text-[#20C9C3]" />
                    <span>Gemini 4 Hydrogen (Free Quota Reasoning)</span>
                  </div>

                  <button
                    onClick={handlePlanGM}
                    disabled={isPlanningGM || !founderDirectiveInput.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-all disabled:opacity-50 shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isPlanningGM ? t.loading : t.planDirective}</span>
                  </button>
                </div>
              </div>

              {/* Latest GM Plan Output */}
              {latestGMPlan && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-white/8 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">
                      General Manager Strategic Briefing
                    </span>
                    <span className="font-mono text-[10px] text-emerald-500">
                      {latestGMPlan.tokensUsed} tokens · {latestGMPlan.latencyMs}ms
                    </span>
                  </div>
                  <div className="text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {latestGMPlan.executiveSummary}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Active Tasks Table & Execution Chain */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-[#F4F7FC]">
                  Workforce Delegations & Execution Chain
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#A8B4C8]">
                  Hierarchical delegation trail tracking responsibilities from Owner & GM down to specialists.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/5">
              {currentTasks.map(task => (
                <div key={task.id} className="py-4 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900 dark:text-[#F4F7FC]">
                        {task.title}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-[#648BFF]">
                        {task.departmentName}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                          task.status === 'completed'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : task.status === 'in_progress'
                            ? 'bg-blue-500/10 text-[#648BFF]'
                            : task.status === 'escalated'
                            ? 'bg-amber-500/10 text-amber-500'
                            : 'bg-slate-500/10 text-slate-500'
                        }`}
                      >
                        {task.status}
                      </span>

                      {task.status !== 'completed' && (
                        <button
                          onClick={() => handleExecuteDelegation(task.id, task.assignedToAgentId)}
                          disabled={isExecutingDelegation}
                          className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#648BFF] hover:bg-[#5277eb] rounded transition-colors"
                        >
                          Execute Delegation
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-[#A8B4C8]">
                    {task.description}
                  </p>

                  {/* Delegation Chain Badges (Requirement 3) */}
                  <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-1">
                    <span className="text-slate-400">{t.delegationChain}:</span>
                    {task.delegationChain.map((node, i) => (
                      <React.Fragment key={i}>
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200">
                          {node}
                        </span>
                        {i < task.delegationChain.length - 1 && (
                          <ArrowRight className="w-3 h-3 text-slate-400 shrink-0 rtl:rotate-180" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Result Data if completed */}
                  {task.resultData && (
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5 text-[11px] font-mono text-slate-700 dark:text-slate-300 mt-2 whitespace-pre-wrap">
                      {task.resultData}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 4: AI HR RECRUITMENT & CAPACITY AUDITS                               */}
      {/* ========================================================================= */}
      {viewMode === 'hr_recruitment' && (
        <div className="space-y-6">
          {/* HR Director Mandate Banner (Requirement 2.B) */}
          <div className="p-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="text-xs text-slate-700 dark:text-[#A8B4C8] space-y-1">
              <span className="font-bold text-slate-900 dark:text-white block">
                AI HR & Workforce Planning Director Mandate (Kareem Fahmy)
              </span>
              <p>
                The AI HR Director audits departmental workloads, identifies missing roles, and proposes structured recruitment.
                <span className="font-bold text-amber-600 dark:text-amber-400"> Strict Owner Approval Policy: </span>
                No AI agent may be recruited or activated into the workforce without explicit authorization by the Platform Owner.
              </p>
            </div>
          </div>

          {/* Proposals List */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-[#F4F7FC]">
                  Workforce Recruitment Proposals ({currentProposals.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#A8B4C8]">
                  Review organizational role proposals submitted by the AI HR Director.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {currentProposals.map(prop => (
                <div
                  key={prop.id}
                  className="p-5 rounded-xl border border-slate-200 dark:border-white/8 bg-slate-50 dark:bg-[#090D18] space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">
                          {prop.roleTitle}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-[#648BFF]">
                          {prop.departmentName}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Proposed: {new Date(prop.proposedAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {prop.status === 'pending_owner_approval' ? (
                        isOwnerSuperAdmin ? (
                          <>
                            <button
                              onClick={() => onResolveProposal(prop.id, 'approved')}
                              className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{t.approveRecruit}</span>
                            </button>
                            <button
                              onClick={() => onResolveProposal(prop.id, 'rejected')}
                              className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg transition-colors"
                            >
                              {t.rejectProposal}
                            </button>
                          </>
                        ) : (
                          <span className="text-[11px] font-mono text-amber-500">
                            Awaiting Owner Super Admin Approval
                          </span>
                        )
                      ) : (
                        <span
                          className={`text-xs font-mono font-bold uppercase ${
                            prop.status === 'approved' ? 'text-emerald-500' : 'text-red-500'
                          }`}
                        >
                          {prop.status}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-[#A8B4C8]">
                    <span className="font-semibold text-slate-900 dark:text-white">Reason for Need: </span>
                    {prop.reasonForNeed}
                  </p>

                  <div className="p-3 rounded-lg bg-white dark:bg-[#111C32] border border-slate-200 dark:border-white/5 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-semibold block mb-1">Workload & Capability Justification:</span>
                    <p>{prop.workloadJustification}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 5: LIVE EXECUTION SANDBOX (Preserves existing execution testing)    */}
      {/* ========================================================================= */}
      {viewMode === 'sandbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Agent Picker */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white block mb-1">
              Select Agent to Execute:
            </span>
            {currentAgents.map(agent => (
              <div
                key={agent.id}
                onClick={() => setSelectedAgentId(agent.id)}
                className={`p-3 rounded-xl border cursor-pointer text-xs transition-colors ${
                  selectedAgent?.id === agent.id
                    ? 'border-[#648BFF] bg-blue-50/20 dark:bg-[#18243B]'
                    : 'border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32]'
                }`}
              >
                <div className="font-semibold text-slate-900 dark:text-white">{agent.name}</div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">{agent.hierarchyLevel} · {agent.departmentName}</div>
              </div>
            ))}
          </div>

          {/* Interactive Prompt Runner */}
          {selectedAgent && (
            <div className="lg:col-span-2 space-y-4">
              <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <h2 className="font-bold text-xs text-slate-900 dark:text-white">
                      Live Testing: {selectedAgent.name}
                    </h2>
                    <p className="text-[10px] text-slate-400 font-mono">
                      Model: {selectedAgent.modelTarget} · Quota: Free-Tier Verified
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">
                    Input Prompt or Scenario Directive:
                  </label>
                  <textarea
                    rows={3}
                    value={sandboxPrompt}
                    onChange={e => setSandboxPrompt(e.target.value)}
                    placeholder="Enter realistic scenario or operational dispatch inquiry..."
                    className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleExecuteSandbox}
                    disabled={isExecutingSandbox || !sandboxPrompt.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#648BFF] to-[#20C9C3] rounded-lg shadow-sm disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{isExecutingSandbox ? t.loading : 'Execute Agent (Gemini 4 Hydrogen)'}</span>
                  </button>
                </div>

                {/* Execution history for this agent */}
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/5 space-y-3">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    Recent Execution Telemetry:
                  </span>
                  {executions.filter(e => e.agentId === selectedAgent.id).slice(0, 3).map(exec => (
                    <div key={exec.id} className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-white/5 text-xs space-y-1 font-mono">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>{exec.timestamp}</span>
                        <span>{exec.latencyMs}ms · {exec.tokensUsed} tokens · {exec.status.toUpperCase()}</span>
                      </div>
                      <p className="text-slate-800 dark:text-slate-200">{exec.outputResult}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
