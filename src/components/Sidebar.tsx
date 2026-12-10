import React, { useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import {
  LayoutDashboard,
  Building2,
  Share2,
  Users,
  Send,
  Blocks,
  ShieldAlert,
  Coins,
  Lock,
  Sparkles,
  Briefcase,
  MapPin,
  X,
} from 'lucide-react';

export type TabKey =
  | 'overview'
  | 'tenants'
  | 'communication'
  | 'agents'
  | 'workspace'
  | 'maps'
  | 'telegram'
  | 'integrations'
  | 'audit'
  | 'financial_guard';

interface SidebarProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  pendingApprovalsCount: number;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = React.memo(({
  activeTab,
  onSelectTab,
  pendingApprovalsCount,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { t } = useLanguage();
  const { isOwnerSuperAdmin, activePersona } = useAuth();

  useEffect(() => {
    if (!mobileOpen || !onCloseMobile) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [mobileOpen, onCloseMobile]);

  const navItems: { key: TabKey; label: string; icon: React.FC<{ className?: string }>; ownerOnly?: boolean; badge?: number }[] = [
    { key: 'overview', label: t.navOverview, icon: LayoutDashboard },
    { key: 'tenants', label: t.navTenants, icon: Building2 },
    { key: 'communication', label: t.navCommunication, icon: Share2 },
    { key: 'agents', label: t.navWorkforce, icon: Users },
    { key: 'workspace', label: t.navWorkspace, icon: Briefcase },
    { key: 'maps', label: t.navMaps, icon: MapPin },
    { key: 'telegram', label: t.navTelegram, icon: Send, ownerOnly: true, badge: pendingApprovalsCount },
    { key: 'integrations', label: t.navIntegrations, icon: Blocks },
    { key: 'audit', label: t.navAudit, icon: ShieldAlert },
    { key: 'financial_guard', label: t.navFinancialGuard, icon: Coins },
  ];

  const handleSelect = (key: TabKey) => {
    onSelectTab(key);
    onCloseMobile?.();
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full overflow-y-auto">
      <div className="space-y-6">
        {/* Partition Card */}
        <div className="p-3 rounded-xl bg-white dark:bg-[#111C32] border border-slate-200 dark:border-white/8">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-slate-500 dark:text-[#A8B4C8]">Active Partition</span>
            <span className="font-mono text-[10px] text-[#20C9C3] uppercase font-semibold">
              {isOwnerSuperAdmin ? 'Super Root' : 'Tenant Sandbox'}
            </span>
          </div>
          <p className="text-xs font-bold text-slate-900 dark:text-[#F4F7FC] truncate">
            {activePersona.tenantName}
          </p>
          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-500 dark:text-[#A8B4C8]">
            <span>Isolation</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">100% Strict</span>
          </div>
        </div>

        {/* Navigation list */}
        <nav aria-label="Workspace sections" className="space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isRestricted = item.ownerOnly && !isOwnerSuperAdmin;
            const isActive = activeTab === item.key;

            return (
              <button
                key={item.key}
                type="button"
                disabled={isRestricted}
                onClick={() => handleSelect(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all text-start cursor-pointer ${
                  isActive
                    ? 'bg-[#648BFF] text-white shadow-sm font-semibold'
                    : isRestricted
                    ? 'opacity-40 cursor-not-allowed text-slate-400 dark:text-slate-600'
                    : 'text-slate-600 dark:text-[#A8B4C8] hover:bg-slate-200/50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {isRestricted ? (
                  <Lock className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
                ) : item.badge && item.badge > 0 ? (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-amber-500 text-slate-950 rounded-full">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info Box */}
      <div className="mt-6 p-3 rounded-xl bg-slate-100 dark:bg-[#111C32] border border-slate-200 dark:border-white/8 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-900 dark:text-[#F4F7FC]">
          <Sparkles className="w-3.5 h-3.5 text-[#20C9C3]" />
          <span>Zero Billing Guarantee</span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-[#A8B4C8] leading-relaxed">
          Operating strictly on free-tier quotas and free open-source infrastructure.
        </p>
        <div className="pt-2 border-t border-slate-200/60 dark:border-white/5 text-[10px] text-slate-400 dark:text-slate-500 flex items-center justify-between font-mono">
          <span>JEKTIER AI · Egypt</span>
          <span>v1.0.0-PRO</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-e border-slate-200 dark:border-white/8 bg-slate-50/50 dark:bg-[#090D18] flex-col p-4 h-[calc(100vh-4rem)] sticky top-16">
        {sidebarContent}
      </aside>

      {/* Mobile & Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-slate-50 dark:bg-[#090D18] border-e border-slate-200 dark:border-white/10 p-4 flex flex-col h-full shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-white/8">
              <span className="text-sm font-bold font-display text-slate-900 dark:text-white">JEKTIER AI</span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
});
