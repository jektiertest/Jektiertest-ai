import React from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { SystemStats, Tenant, AIAgent, AgentExecution } from '../types/index.ts';
import {
  Building2,
  Bot,
  Share2,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Sparkles,
  Info,
} from 'lucide-react';

interface OverviewTabProps {
  stats: SystemStats | null;
  tenants: Tenant[];
  agents: AIAgent[];
  executions: AgentExecution[];
  onNavigate: (tab: any) => void;
  onOpenNewCompany: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  stats,
  tenants,
  agents,
  executions,
  onNavigate,
  onOpenNewCompany,
}) => {
  const { t } = useLanguage();
  const { isOwnerSuperAdmin, activePersona } = useAuth();

  const tokenUsage = stats?.stats.freeMonthlyTokensUsed || 14250;
  const tokenLimit = stats?.stats.freeMonthlyTokensLimit || 1000000;
  const tokenPercent = ((tokenUsage / tokenLimit) * 100).toFixed(1);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner: Mission & Hertz Benchmark Notice */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111C32] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-[#648BFF]/10 text-[#648BFF] shrink-0 mt-0.5">
            <Info className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
              <span>JEKTIER AI Mission & Operational Benchmark</span>
              <span className="text-slate-400 dark:text-slate-500">·</span>
              <span className="text-[#20C9C3] font-normal">Based in Egypt · Serving Worldwide</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-[#A8B4C8] mt-1 leading-relaxed">
              {t.hertzBenchmarkNotice}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-xs font-mono px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{t.billingProtectionActive}</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tenants */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#A8B4C8]">
            <span>{t.totalTenants}</span>
            <Building2 className="w-4 h-4 text-[#648BFF]" />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono tracking-tight text-slate-900 dark:text-[#F4F7FC]">
              {tenants.length}
            </span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400">100% Isolated</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-500 dark:text-[#A8B4C8]">
            <span>Active Partitions</span>
            <button
              onClick={() => onNavigate('tenants')}
              className="text-[#648BFF] hover:underline flex items-center gap-0.5"
            >
              <span>Manage</span>
              <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" />
            </button>
          </div>
        </div>

        {/* AI Agents */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#A8B4C8]">
            <span>{t.activeAIAgents}</span>
            <Bot className="w-4 h-4 text-[#20C9C3]" />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono tracking-tight text-slate-900 dark:text-[#F4F7FC]">
              {agents.filter(a => a.status === 'active').length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Gemini 4 Ready</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-500 dark:text-[#A8B4C8]">
            <span>Total Executions: {executions.length}</span>
            <button
              onClick={() => onNavigate('agents')}
              className="text-[#648BFF] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              <span>Inspect</span>
              <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" />
            </button>
          </div>
        </div>

        {/* Channels */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#A8B4C8]">
            <span>{t.commChannels}</span>
            <Share2 className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold font-mono tracking-tight text-slate-900 dark:text-[#F4F7FC]">
              {stats?.stats.totalChannels || 8}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Omni-Channel</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-500 dark:text-[#A8B4C8]">
            <span>WhatsApp / TG / Tel</span>
            <button
              onClick={() => onNavigate('communication')}
              className="text-[#648BFF] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              <span>Hub</span>
              <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" />
            </button>
          </div>
        </div>

        {/* Free-Tier Token Consumption */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#A8B4C8]">
            <span>{t.freeTierUsage}</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold font-mono tracking-tight text-slate-900 dark:text-[#F4F7FC]">
                {tokenUsage.toLocaleString()}
              </span>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                / {tokenLimit.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-white/10 h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#648BFF] to-[#20C9C3] h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(1, Number(tokenPercent)))}%` }}
              />
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-500 dark:text-[#A8B4C8]">
            <span>{tokenPercent}% Quota Used</span>
            <span className="text-emerald-500 font-medium font-mono">$0.00 Cost</span>
          </div>
        </div>
      </div>

      {/* Middle Split: Quick Operations & Registered Companies Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Registered Companies Snapshot */}
        <div className="lg:col-span-2 p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-[#F4F7FC]">
                {t.allCompanies}
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-0.5">
                {isOwnerSuperAdmin
                  ? 'Showing all enterprise partitions under global founder purview.'
                  : `Isolated view for ${activePersona.tenantName}.`}
              </p>
            </div>
            {isOwnerSuperAdmin && (
              <button
                onClick={onOpenNewCompany}
                className="px-3 py-1.5 text-xs font-medium text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                + {t.newCompany}
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {tenants.map(tenant => (
              <div
                key={tenant.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-white/2 rounded-lg px-2 -mx-2 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-slate-900 dark:text-[#F4F7FC]">
                      {tenant.name}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-600">·</span>
                    <span className="text-[11px] text-slate-500 dark:text-[#A8B4C8]">
                      {tenant.country}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-[#A8B4C8] mt-0.5 line-clamp-1">
                    {tenant.industry}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono shrink-0">
                  <div className="text-right">
                    <p className="text-slate-900 dark:text-[#F4F7FC] font-medium">
                      {tenant.monthlyAiRuns} / {tenant.maxAiRunsQuota}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">Runs Quota</p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-blue-500/10 text-[#648BFF]">
                    {tenant.tier}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Platform Sentinel & Quick Actions */}
        <div className="space-y-6">
          {/* Quick Actions Card */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32]">
            <h3 className="text-sm font-bold text-slate-900 dark:text-[#F4F7FC] mb-3">
              {t.quickActions}
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => onNavigate('agents')}
                className="w-full flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#648BFF] text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors text-left rtl:text-right"
              >
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-[#20C9C3]" />
                  <span>Open AI Workforce OS & Delegation Planner</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 rtl:-scale-x-100" />
              </button>

              <button
                onClick={() => onNavigate('communication')}
                className="w-full flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#648BFF] text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors text-start cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-purple-400" />
                  <span>Configure WhatsApp / Telegram Link</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 rtl:-scale-x-100" />
              </button>

              {isOwnerSuperAdmin && (
                <button
                  onClick={() => onNavigate('telegram')}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#648BFF] text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors text-start cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#648BFF]" />
                    <span>Open Owner Telegram Admin Bot</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 rtl:-scale-x-100" />
                </button>
              )}
            </div>
          </div>

          {/* System Health Status */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32]">
            <h3 className="text-sm font-bold text-slate-900 dark:text-[#F4F7FC] mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#20C9C3]" />
              <span>Free-Tier Health Sentinel</span>
            </h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-[#A8B4C8]">Google Gemini 4 Hydrogen</span>
                <span className="text-emerald-500 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Free Quota Active
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-[#A8B4C8]">Database Engine</span>
                <span className="text-emerald-500 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Atomic JSON Store
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-[#A8B4C8]">Paid Billing Protection</span>
                <span className="text-emerald-500 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Hard Lock ($0.00)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-[#A8B4C8]">Telegram Owner Bot</span>
                <span className="text-[#648BFF] font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Allowlist Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Execution Logs Telemetry */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-[#F4F7FC]">
              {t.recentExecutions}
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#A8B4C8]">
              Server-side execution feed with latency metrics and token consumption.
            </p>
          </div>
          <button
            onClick={() => onNavigate('agents')}
            className="text-xs text-[#648BFF] hover:underline"
          >
            {t.view} {t.executionHistory}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right">
            <thead className="text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-white/5">
              <tr>
                <th className="py-2.5 pr-4 rtl:pr-0 rtl:pl-4">Agent Name</th>
                <th className="py-2.5 px-4">Prompt Context</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 font-mono text-right rtl:text-left">Latency</th>
                <th className="py-2.5 pl-4 rtl:pl-0 rtl:pr-4 font-mono text-right rtl:text-left">Tokens</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {executions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 dark:text-[#A8B4C8]">
                    No recent execution telemetry recorded for this partition yet.
                  </td>
                </tr>
              ) : (
                executions.slice(0, 5).map(exec => (
                  <tr key={exec.id} className="hover:bg-slate-50/50 dark:hover:bg-white/2 transition-colors">
                    <td className="py-3 pe-4 font-medium text-slate-900 dark:text-[#F4F7FC] whitespace-nowrap">
                      {exec.agentName}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-[#A8B4C8] max-w-md truncate">
                      {exec.inputPrompt}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${
                          exec.status === 'success'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : exec.status === 'escalated'
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            : 'bg-red-500/10 text-red-600 dark:text-red-400'
                        }`}
                      >
                        {exec.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-end text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {exec.latencyMs}ms
                    </td>
                    <td className="py-3 ps-4 font-mono text-end text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {exec.tokensUsed}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
