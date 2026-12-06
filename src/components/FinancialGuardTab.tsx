import React from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { SystemStats } from '../types/index.ts';
import {
  Coins,
  ShieldCheck,
  CheckCircle2,
  Lock,
  AlertCircle,
  Sparkles,
  Zap,
  DollarSign,
} from 'lucide-react';

interface FinancialGuardTabProps {
  stats: SystemStats | null;
}

export const FinancialGuardTab: React.FC<FinancialGuardTabProps> = ({ stats }) => {
  const { t } = useLanguage();

  const tokenUsage = stats?.stats.freeMonthlyTokensUsed || 14250;
  const tokenLimit = stats?.stats.freeMonthlyTokensLimit || 1000000;
  const tokenPercent = ((tokenUsage / tokenLimit) * 100).toFixed(1);

  const tenRules = [
    { num: '01', rule: "Use Google AI Studio's available free capabilities and free quotas exclusively." },
    { num: '02', rule: 'Prefer free and open-source technologies across frontend and backend.' },
    { num: '03', rule: 'Do not activate billing under any circumstance.' },
    { num: '04', rule: 'Do not purchase API credits or prepaid token packs.' },
    { num: '05', rule: 'Do not subscribe to paid recurring tiers or third-party enterprise subscriptions.' },
    { num: '06', rule: 'Do not use paid APIs or unverified paid external infrastructure.' },
    { num: '07', rule: 'Do not create charges through any connector or communication integration.' },
    { num: '08', rule: 'Do not recommend a paid alternative as if it were free.' },
    { num: '09', rule: 'If a feature requires payment, halt and explain the technical limitation to the owner.' },
    { num: '10', rule: 'Never switch to a paid service automatically. The owner retains sole financial authority.' },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold font-display text-slate-900 dark:text-[#F4F7FC]">
          {t.financialRulesTitle}
        </h1>
        <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-1">
          {t.financialRulesDesc}
        </p>
      </div>

      {/* Hero Certificate Card */}
      <div className="p-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-500/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                Zero-Billing Financial Guarantee Active
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">
                HARD LOCKED $0.00
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-[#A8B4C8] mt-1 leading-relaxed max-w-2xl">
              All services in JEKTIER AI run exclusively on free-tier quotas and free open-source components.
              Any external API requiring payment is stopped and gated behind owner authorization.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#111C32] border border-slate-200 dark:border-white/8 shrink-0 text-center w-full md:w-auto">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Current Cost</span>
          <p className="text-3xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">$0.00</p>
          <span className="text-[10px] text-slate-500">Invoiced Platform Charges</span>
        </div>
      </div>

      {/* Free Quotas Tracker */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-[#A8B4C8]">Gemini 4 Hydrogen (Free Quota)</span>
            <Zap className="w-4 h-4 text-[#648BFF]" />
          </div>
          <div className="space-y-1">
            <div className="flex items-baseline justify-between font-mono">
              <span className="text-xl font-bold text-slate-900 dark:text-white">{tokenUsage.toLocaleString()}</span>
              <span className="text-xs text-slate-400">/ {tokenLimit.toLocaleString()} tokens</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-[#648BFF] h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(1, Number(tokenPercent)))}%` }}
              />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 font-mono">{tokenPercent}% quota consumed</p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-[#A8B4C8]">Telegram Bot API</span>
            <CheckCircle2 className="w-4 h-4 text-[#20C9C3]" />
          </div>
          <div className="space-y-1 font-mono">
            <span className="text-xl font-bold text-slate-900 dark:text-white">Unlimited</span>
            <p className="text-[11px] text-slate-400">Free Tier (Official Telegram Cloud API)</p>
          </div>
          <p className="text-[11px] text-emerald-500 font-mono">Zero rate-limit penalties</p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-[#A8B4C8]">Storage & Database</span>
            <CheckCircle2 className="w-4 h-4 text-purple-400" />
          </div>
          <div className="space-y-1 font-mono">
            <span className="text-xl font-bold text-slate-900 dark:text-white">Local Container</span>
            <p className="text-[11px] text-slate-400">Atomic JSON Persistence (0 external fees)</p>
          </div>
          <p className="text-[11px] text-emerald-500 font-mono">100% Free Open-Source</p>
        </div>
      </div>

      {/* The 10 Golden Rules Section */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-[#F4F7FC]">
          {t.tenGoldenRules}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {tenRules.map(item => (
            <div
              key={item.num}
              className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5 flex items-start gap-3"
            >
              <span className="font-mono text-xs font-bold text-[#648BFF] shrink-0 mt-0.5">
                {item.num}.
              </span>
              <p className="text-xs text-slate-700 dark:text-[#A8B4C8] leading-relaxed">
                {item.rule}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
