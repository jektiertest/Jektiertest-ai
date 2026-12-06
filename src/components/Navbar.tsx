import React from 'react';
import { useAuth, DEMO_PERSONAS } from '../context/AuthContext.tsx';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { SupportedLanguage } from '../types/index.ts';
import { Shield, Moon, Sun, Globe, ChevronDown, Check, UserCheck } from 'lucide-react';

interface NavbarProps {
  activeTabTitle: string;
  onOpenNewCompanyModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTabTitle, onOpenNewCompanyModal }) => {
  const { activePersona, switchPersona, isOwnerSuperAdmin } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [personaOpen, setPersonaOpen] = React.useState(false);
  const [langOpen, setLangOpen] = React.useState(false);

  const languages: { code: SupportedLanguage; label: string; flag: string }[] = [
    { code: 'en', label: 'English', flag: 'EN' },
    { code: 'ar', label: 'العربية (RTL)', flag: 'AR' },
    { code: 'it', label: 'Italiano', flag: 'IT' },
    { code: 'de', label: 'Deutsch', flag: 'DE' },
    { code: 'pl', label: 'Polski', flag: 'PL' },
    { code: 'cs', label: 'Čeština', flag: 'CS' },
  ];

  return (
    <header className="h-16 px-6 border-b border-slate-200 dark:border-white/8 bg-white/95 dark:bg-[#090D18]/95 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between gap-8">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-4 shrink-0">
        <a href="#overview" className="text-xl font-bold tracking-tight font-display text-slate-900 dark:text-[#F4F7FC] whitespace-nowrap shrink-0 flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#648BFF] to-[#20C9C3] flex items-center justify-center text-white font-black text-sm shadow-sm">
            J
          </span>
          <span>JEKTIER AI</span>
        </a>
        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 dark:text-[#A8B4C8]">
          <span>Egypt & Global</span>
          <span aria-hidden="true">·</span>
          <span>Free-Tier Engine</span>
        </div>
      </div>

      {/* Zone 2: Navigation & Section Breadcrumbs */}
      <div className="hidden md:flex items-center gap-3 text-sm text-slate-600 dark:text-[#A8B4C8] min-w-0">
        <span className="text-slate-400 dark:text-slate-600">Workspace /</span>
        <span className="font-medium text-slate-900 dark:text-[#F4F7FC] truncate">{activeTabTitle}</span>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">{activePersona.tenantName}</span>
      </div>

      {/* Zone 3: Actions, Persona Switcher, Language & Theme */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Persona Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setPersonaOpen(!personaOpen);
              setLangOpen(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111C32] text-slate-700 dark:text-[#F4F7FC] hover:bg-slate-100 dark:hover:bg-[#18243B] transition-colors whitespace-nowrap shrink-0"
            title="Switch RBAC Persona"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#648BFF]" />
            <span className="max-w-[130px] truncate">{activePersona.name}</span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
              {activePersona.role.replace('_', ' ')}
            </span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </button>

          {personaOpen && (
            <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-72 p-2 bg-white dark:bg-[#111C32] rounded-xl border border-slate-200 dark:border-white/10 shadow-xl z-50">
              <div className="px-3 py-2 border-b border-slate-100 dark:border-white/5 mb-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{t.roleSwitcher}</p>
                <p className="text-[11px] text-slate-500 dark:text-[#A8B4C8]">{t.tenantIsolationEnforced}</p>
              </div>
              <div className="space-y-1">
                {DEMO_PERSONAS.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      switchPersona(p.id);
                      setPersonaOpen(false);
                    }}
                    className={`w-full text-left rtl:text-right px-3 py-2 rounded-lg text-xs transition-colors flex items-start justify-between gap-2 ${
                      activePersona.id === p.id
                        ? 'bg-blue-50 dark:bg-[#18243B] text-[#648BFF]'
                        : 'text-slate-700 dark:text-[#A8B4C8] hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-[10px] opacity-75">{p.tenantName}</p>
                    </div>
                    {activePersona.id === p.id && <Check className="w-4 h-4 text-[#648BFF] shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Language Selector */}
        <div className="relative">
          <button
            onClick={() => {
              setLangOpen(!langOpen);
              setPersonaOpen(false);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111C32] text-slate-700 dark:text-[#F4F7FC] hover:bg-slate-100 dark:hover:bg-[#18243B] transition-colors whitespace-nowrap shrink-0"
            title="Change Language"
          >
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-mono uppercase">{language}</span>
          </button>

          {langOpen && (
            <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-44 p-1.5 bg-white dark:bg-[#111C32] rounded-xl border border-slate-200 dark:border-white/10 shadow-xl z-50">
              {languages.map(l => (
                <button
                  key={l.code}
                  onClick={() => {
                    setLanguage(l.code);
                    setLangOpen(false);
                  }}
                  className={`w-full text-left rtl:text-right px-3 py-2 rounded-lg text-xs flex items-center justify-between ${
                    language === l.code
                      ? 'bg-blue-50 dark:bg-[#18243B] text-[#648BFF] font-medium'
                      : 'text-slate-700 dark:text-[#A8B4C8] hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  <span>{l.label}</span>
                  <span className="font-mono text-[10px] opacity-70">{l.flag}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111C32] text-slate-700 dark:text-[#F4F7FC] hover:bg-slate-100 dark:hover:bg-[#18243B] transition-colors shrink-0"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Theme`}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>

        {/* Primary Action Button (Only for Owner) */}
        {isOwnerSuperAdmin && (
          <button
            onClick={onOpenNewCompanyModal}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{t.provisionCompany}</span>
          </button>
        )}
      </div>
    </header>
  );
};
