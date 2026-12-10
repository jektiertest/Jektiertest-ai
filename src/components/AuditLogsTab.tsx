import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { AuditLog } from '../types/index.ts';
import {
  ShieldAlert,
  Search,
  Filter,
  Download,
  AlertTriangle,
  Info,
  CheckCircle2,
} from 'lucide-react';

interface AuditLogsTabProps {
  logs: AuditLog[];
}

export const AuditLogsTab: React.FC<AuditLogsTabProps> = ({ logs }) => {
  const { t } = useLanguage();
  const { isOwnerSuperAdmin, activePersona } = useAuth();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredLogs = logs.filter(log => {
    const matchesSearch =
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.actor.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      log.tenantName.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || log.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(filteredLogs, null, 2)], { type: 'application/json;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', objectUrl);
    downloadAnchor.setAttribute('download', `jektier-audit-logs-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display text-slate-900 dark:text-[#F4F7FC]">
            {t.auditLogsTitle}
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-1">
            {t.auditLogsDesc}
          </p>
        </div>

        <button
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111C32] text-slate-700 dark:text-[#F4F7FC] hover:bg-slate-50 dark:hover:bg-[#18243B] transition-colors self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export JSON</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-3 pointer-events-none" />
          <input
            type="text"
            aria-label="Search audit logs"
            placeholder={t.search}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full ps-9 pe-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111C32] text-slate-900 dark:text-[#F4F7FC] focus:outline-none focus:border-[#648BFF]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#111C32] rounded-lg overflow-x-auto">
          {['all', 'security', 'tenant', 'agent', 'comm', 'billing_guard'].map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 text-xs font-medium rounded capitalize whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-[#A8B4C8]'
              }`}
            >
              {cat === 'all' ? 'All' : cat.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Logs Table */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32]">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right">
            <thead className="text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-white/5">
              <tr>
                <th className="py-2.5 pr-4 rtl:pr-0 rtl:pl-4 font-mono">Timestamp</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Actor</th>
                <th className="py-2.5 px-4">Tenant</th>
                <th className="py-2.5 px-4">Severity</th>
                <th className="py-2.5 pl-4 rtl:pl-0 rtl:pr-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 dark:text-[#A8B4C8]">
                    No audit log entries match the current filter.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-white/2 transition-colors">
                    <td className="py-3 pe-4 font-mono text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-900 dark:text-[#F4F7FC] whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-[#A8B4C8] whitespace-nowrap">
                      <span className="font-medium text-slate-900 dark:text-white">{log.actor}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">{log.actorRole}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {log.tenantName}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
                          log.severity === 'critical'
                            ? 'bg-red-500/10 text-red-500'
                            : log.severity === 'warning'
                            ? 'bg-amber-500/10 text-amber-500'
                            : 'bg-blue-500/10 text-[#648BFF]'
                        }`}
                      >
                        {log.severity}
                      </span>
                    </td>
                    <td className="py-3 ps-4 text-slate-600 dark:text-[#A8B4C8] max-w-sm">
                      {log.details}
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
