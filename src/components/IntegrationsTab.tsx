import React from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { Integration } from '../types/index.ts';
import {
  Blocks,
  CheckCircle2,
  Clock,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  Lock,
} from 'lucide-react';

interface IntegrationsTabProps {
  integrations: Integration[];
  onUpdateIntegration: (id: string, updates: Partial<Integration>) => Promise<void>;
}

export const IntegrationsTab: React.FC<IntegrationsTabProps> = ({
  integrations,
  onUpdateIntegration,
}) => {
  const { t } = useLanguage();
  const { isOwnerSuperAdmin } = useAuth();

  const getStatusBadge = (status: Integration['status']) => {
    switch (status) {
      case 'connected':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-3 h-3" />
            CONNECTED
          </span>
        );
      case 'auth_required':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Clock className="w-3 h-3" />
            AUTH REQUIRED
          </span>
        );
      case 'not_configured':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-500/10 text-slate-500">
            <HelpCircle className="w-3 h-3" />
            NOT CONFIGURED
          </span>
        );
      case 'planned':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-blue-500/10 text-[#648BFF]">
            PLANNED ROADMAP
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-red-500/10 text-red-500">
            <AlertTriangle className="w-3 h-3" />
            ERROR
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold font-display text-slate-900 dark:text-[#F4F7FC]">
          {t.integrationsTitle}
        </h1>
        <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-1">
          {t.integrationsDesc}
        </p>
      </div>

      {/* Integration Directives Banner */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-white/8 bg-blue-50/50 dark:bg-[#111C32]/70 flex items-start gap-3">
        <ShieldCheck className="w-4 h-4 text-[#648BFF] shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 dark:text-[#A8B4C8] leading-relaxed">
          <span className="font-semibold text-slate-900 dark:text-white">Strict Free-Tier Architecture: </span>
          All connectors are evaluated against zero-billing criteria before integration. No paid subscriptions, API credits, or third-party invoices can be activated without explicit owner approval.
        </div>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {integrations.map(int => (
          <div
            key={int.id}
            className="p-5 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] flex flex-col justify-between space-y-4 hover:border-slate-300 dark:hover:border-white/20 transition-all"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[#648BFF] shrink-0">
                    <Blocks className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-xs text-slate-900 dark:text-[#F4F7FC]">
                      {int.name}
                    </h2>
                    <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase">
                      {int.category.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {getStatusBadge(int.status)}
              </div>

              <p className="mt-3 text-xs text-slate-600 dark:text-[#A8B4C8] leading-relaxed">
                {int.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs">
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                ✓ 100% Free-Tier Verified
              </span>

              <a
                href={int.documentationUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="text-[#648BFF] hover:underline flex items-center gap-1 text-[11px]"
              >
                <span>Docs</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
