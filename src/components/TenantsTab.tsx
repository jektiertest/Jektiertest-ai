import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { Tenant, User } from '../types/index.ts';
import {
  Building2,
  Users,
  Bot,
  Share2,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Plus,
  Shield,
  ExternalLink,
} from 'lucide-react';

interface TenantsTabProps {
  tenants: Tenant[];
  users: User[];
  onOpenCreateModal: () => void;
  onUpdateTenant: (id: string, updates: Partial<Tenant>) => Promise<void>;
}

export const TenantsTab: React.FC<TenantsTabProps> = ({
  tenants,
  users,
  onOpenCreateModal,
  onUpdateTenant,
}) => {
  const { t } = useLanguage();
  const { isOwnerSuperAdmin, activePersona } = useAuth();

  const [search, setSearch] = useState('');
  const [selectedTenantId, setSelectedTenantId] = useState<string>(tenants[0]?.id || '');
  const [industryFilter, setIndustryFilter] = useState('all');

  const filteredTenants = tenants.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
                          t.industry.toLowerCase().includes(search.toLowerCase()) ||
                          t.country.toLowerCase().includes(search.toLowerCase());
    const matchesIndustry = industryFilter === 'all' || t.industry.toLowerCase().includes(industryFilter.toLowerCase());
    return matchesSearch && matchesIndustry;
  });

  const selectedTenant = tenants.find(t => t.id === selectedTenantId) || tenants[0];
  const tenantUsers = users.filter(u => u.tenantId === selectedTenant?.id);

  const handleToggleStatus = async () => {
    if (!selectedTenant) return;
    const nextStatus = selectedTenant.status === 'active' ? 'suspended' : 'active';
    await onUpdateTenant(selectedTenant.id, { status: nextStatus });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display text-slate-900 dark:text-[#F4F7FC]">
            {t.companyManagement}
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-1">
            {t.companyManagementDesc}
          </p>
        </div>

        {isOwnerSuperAdmin && (
          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.provisionCompany}</span>
          </button>
        )}
      </div>

      {/* Strict Tenant Isolation Guarantee Banner */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-white/8 bg-blue-50/50 dark:bg-[#111C32]/70 flex items-start gap-3">
        <Shield className="w-4 h-4 text-[#648BFF] shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 dark:text-[#A8B4C8] leading-relaxed">
          <span className="font-semibold text-slate-900 dark:text-white">Strict Isolation Enforced: </span>
          Each company functions in a ring-fenced partition with its own dedicated users, AI agents, contact channels, and execution logs.
          Cross-tenant data exposure is strictly prohibited by backend role authorization and database filtering.
        </div>
      </div>

      {/* Main Layout: Left Tenant List, Right Tenant Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Tenant List */}
        <div className="space-y-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-3 pointer-events-none" />
            <input
              type="text"
              aria-label="Search companies and tenants"
              placeholder={t.search}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full ps-9 pe-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111C32] text-slate-900 dark:text-[#F4F7FC] focus:outline-none focus:border-[#648BFF]"
            />
          </div>

          <div className="space-y-2">
            {filteredTenants.length === 0 ? (
              <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-[#A8B4C8]">
                No matching companies found.
              </div>
            ) : filteredTenants.map(tenant => {
              const isSelected = tenant.id === selectedTenant?.id;
              return (
                <div
                  key={tenant.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedTenantId(tenant.id)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedTenantId(tenant.id);
                    }
                  }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#648BFF] bg-blue-50/30 dark:bg-[#18243B] shadow-sm'
                      : 'border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-slate-900 dark:text-[#F4F7FC] truncate">
                      {tenant.name}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                        tenant.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-red-500/10 text-red-600 dark:text-red-400'
                      }`}
                    >
                      {tenant.status.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-[#A8B4C8] mt-1 line-clamp-1">
                    {tenant.industry}
                  </p>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                    <span>{tenant.tier}</span>
                    <span>{tenant.country}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Detailed View */}
        {selectedTenant && (
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-6">
              {/* Tenant Title & Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-[#F4F7FC]">
                      {selectedTenant.name}
                    </h2>
                    <span className="text-xs px-2 py-0.5 rounded font-mono bg-blue-500/10 text-[#648BFF]">
                      {selectedTenant.slug}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-0.5">
                    {selectedTenant.industry} · {selectedTenant.country}
                  </p>
                </div>

                {isOwnerSuperAdmin && (
                  <button
                    onClick={handleToggleStatus}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      selectedTenant.status === 'active'
                        ? 'border-red-500/30 text-red-600 hover:bg-red-500/10'
                        : 'border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10'
                    }`}
                  >
                    {selectedTenant.status === 'active' ? 'Suspend Partition' : 'Reactivate Partition'}
                  </button>
                )}
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5">
                  <span className="text-[11px] text-slate-500 dark:text-[#A8B4C8]">AI Runs Quota</span>
                  <p className="text-base font-bold font-mono text-slate-900 dark:text-white mt-1">
                    {selectedTenant.monthlyAiRuns} / {selectedTenant.maxAiRunsQuota}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5">
                  <span className="text-[11px] text-slate-500 dark:text-[#A8B4C8]">Active Agents</span>
                  <p className="text-base font-bold font-mono text-slate-900 dark:text-white mt-1">
                    {selectedTenant.activeAgentsCount} Agents
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5">
                  <span className="text-[11px] text-slate-500 dark:text-[#A8B4C8]">Contact Channels</span>
                  <p className="text-base font-bold font-mono text-slate-900 dark:text-white mt-1">
                    {selectedTenant.contactChannelsCount} Channels
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5">
                  <span className="text-[11px] text-slate-500 dark:text-[#A8B4C8]">Tier Allocation</span>
                  <p className="text-base font-bold font-mono text-[#648BFF] mt-1">
                    {selectedTenant.tier}
                  </p>
                </div>
              </div>

              {/* Tenant Notes & Benchmark Information */}
              {selectedTenant.notes && (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5 text-xs text-slate-600 dark:text-[#A8B4C8]">
                  <p className="font-semibold text-slate-900 dark:text-white mb-1">Architecture Notes & Objectives:</p>
                  <p className="leading-relaxed">{selectedTenant.notes}</p>
                </div>
              )}

              {/* Provisioned Users for this Tenant */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span>Authorized Tenant Personnel ({tenantUsers.length})</span>
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left rtl:text-right">
                    <thead className="border-b border-slate-100 dark:border-white/5 text-slate-400">
                      <tr>
                        <th className="py-2 pr-4 rtl:pr-0 rtl:pl-4">Name</th>
                        <th className="py-2 px-4">Email</th>
                        <th className="py-2 px-4">Role</th>
                        <th className="py-2 pl-4 rtl:pl-0 rtl:pr-4">Department</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {tenantUsers.map(u => (
                        <tr key={u.id}>
                          <td className="py-2.5 pr-4 rtl:pr-0 rtl:pl-4 font-medium text-slate-900 dark:text-[#F4F7FC]">
                            {u.name}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-slate-500 dark:text-slate-400">
                            {u.email}
                          </td>
                          <td className="py-2.5 px-4">
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/10 text-purple-600 dark:text-purple-400">
                              {u.role}
                            </span>
                          </td>
                          <td className="py-2.5 pl-4 rtl:pl-0 rtl:pr-4 text-slate-500 dark:text-slate-400">
                            {u.department || 'Operations'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
