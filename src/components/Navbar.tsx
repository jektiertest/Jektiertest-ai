import React, { useEffect, useRef } from 'react';
import { useAuth, DEMO_PERSONAS } from '../context/AuthContext.tsx';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { SupportedLanguage } from '../types/index.ts';
import { Shield, Moon, Sun, Globe, ChevronDown, Check, UserCheck, Menu } from 'lucide-react';

interface NavbarProps {
  activeTabTitle: string;
  onOpenNewCompanyModal: () => void;
  onToggleMobileMenu: () => void;
  isMobileMenuOpen: boolean;
}

const LANGUAGES: { code: SupportedLanguage; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: 'EN' },
  { code: 'ar', label: 'العربية (RTL)', flag: 'AR' },
  { code: 'it', label: 'Italiano', flag: 'IT' },
  { code: 'de', label: 'Deutsch', flag: 'DE' },
  { code: 'pl', label: 'Polski', flag: 'PL' },
  { code: 'cs', label: 'Čeština', flag: 'CS' },
];

export const Navbar: React.FC<NavbarProps> = React.memo(({
  activeTabTitle,
  onOpenNewCompanyModal,
  onToggleMobileMenu,
  isMobileMenuOpen,
}) => {
  const { activePersona, switchPersona, isOwnerSuperAdmin } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [personaOpen, setPersonaOpen] = React.useState(false);
  const [langOpen, setLangOpen] = React.useState(false);

  const personaMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (personaMenuRef.current && !personaMenuRef.current.contains(e.target as Node)) {
        setPersonaOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPersonaOpen(false);
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header className="h-16 px-3 sm:px-6 border-b border-slate-200 dark:border-white/8 bg-white/95 dark:bg-[#090D18]/95 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between gap-2 sm:gap-6">
      {/* Zone 1: Mobile Menu Trigger + Wordmark */}
      <div className="flex items-center gap-2.5 sm:gap-4 shrink-0 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111C32] text-slate-700 dark:text-[#F4F7FC] hover:bg-slate-100 dark:hover:bg-[#18243B] transition-colors cursor-pointer"
          aria-label="Toggle navigation menu"
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation-drawer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <a
          href="#overview"
          className="text-base sm:text-xl font-bold tracking-tight font-display text-slate-900 dark:text-[#F4F7FC] whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#648BFF] to-[#20C9C3] flex items-center justify-center text-white font-black text-sm shadow-sm shrink-0">
            J
          </span>
          <span>JEKTIER AI</span>
        </a>
        <div className="hidden xl:flex items-center gap-2 text-xs text-slate-500 dark:text-[#A8B4C8]">
          <span>Egypt & Global</span>
          <span aria-hidden="true">·</span>
          <span>Free-Tier Engine</span>
        </div>
      </div>

      {/* Zone 2: Navigation & Section Breadcrumbs */}
      <div className="hidden md:flex items-center gap-2 text-sm text-slate-600 dark:text-[#A8B4C8] min-w-0">
        <span className="text-slate-400 dark:text-slate-600 shrink-0">Workspace /</span>
        <span className="font-medium text-slate-900 dark:text-[#F4F7FC] truncate">{activeTabTitle}</span>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700 hidden lg:inline">·</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[160px] hidden lg:inline">{activePersona.tenantName}</span>
      </div>

      {/* Zone 3: Actions, Persona Switcher, Language & Theme */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Persona Switcher Dropdown */}
        <div className="relative" ref={personaMenuRef}>
          <button
            type="button"
            onClick={() => {
              setPersonaOpen(!personaOpen);
              setLangOpen(false);
            }}
            aria-haspopup="menu"
            aria-expanded={personaOpen}
            aria-label="Switch RBAC Persona"
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111C32] text-slate-700 dark:text-[#F4F7FC] hover:bg-slate-100 dark:hover:bg-[#18243B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Switch RBAC Persona"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#648BFF] shrink-0" />
            <span className="max-w-[85px] sm:max-w-[130px] truncate">{activePersona.name}</span>
            <span className="hidden sm:inline text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
              {activePersona.role.replace('_', ' ')}
            </span>
            <ChevronDown className={`w-3 h-3 opacity-60 transition-transform ${personaOpen ? 'rotate-180' : ''}`} />
          </button>

          {personaOpen && (
            <div
              role="menu"
              aria-label={t.roleSwitcher}
              className="absolute end-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] p-2 bg-white dark:bg-[#111C32] rounded-xl border border-slate-200 dark:border-white/10 shadow-xl z-50"
            >
              <div className="px-3 py-2 border-b border-slate-100 dark:border-white/5 mb-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{t.roleSwitcher}</p>
                <p className="text-[11px] text-slate-500 dark:text-[#A8B4C8]">{t.tenantIsolationEnforced}</p>
              </div>
              <div className="space-y-1">
                {DEMO_PERSONAS.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      switchPersona(p.id);
                      setPersonaOpen(false);
                    }}
                    className={`w-full text-start px-3 py-2 rounded-lg text-xs transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                      activePersona.id === p.id
                        ? 'bg-blue-50 dark:bg-[#18243B] text-[#648BFF]'
                        : 'text-slate-700 dark:text-[#A8B4C8] hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">{p.name}</p>
                      <p className="text-[10px] opacity-75 truncate">{p.tenantName}</p>
                    </div>
                    {activePersona.id === p.id && <Check className="w-4 h-4 text-[#648BFF] shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Language Selector */}
        <div className="relative" ref={langMenuRef}>
          <button
            type="button"
            onClick={() => {
              setLangOpen(!langOpen);
              setPersonaOpen(false);
            }}
            aria-haspopup="menu"
            aria-expanded={langOpen}
            aria-label="Change Language"
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111C32] text-slate-700 dark:text-[#F4F7FC] hover:bg-slate-100 dark:hover:bg-[#18243B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Change Language"
          >
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-mono uppercase">{language}</span>
          </button>

          {langOpen && (
            <div
              role="menu"
              aria-label="Language selection"
              className="absolute end-0 mt-2 w-44 p-1.5 bg-white dark:bg-[#111C32] rounded-xl border border-slate-200 dark:border-white/10 shadow-xl z-50"
            >
              {LANGUAGES.map(l => (
                <button
                  key={l.code}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setLanguage(l.code);
                    setLangOpen(false);
                  }}
                  className={`w-full text-start px-3 py-2 rounded-lg text-xs flex items-center justify-between cursor-pointer ${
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
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111C32] text-slate-700 dark:text-[#F4F7FC] hover:bg-slate-100 dark:hover:bg-[#18243B] transition-colors shrink-0 cursor-pointer"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Theme`}
          aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Theme`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>

        {/* Primary Action Button (Only for Owner) */}
        {isOwnerSuperAdmin && (
          <button
            type="button"
            onClick={onOpenNewCompanyModal}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{t.provisionCompany}</span>
          </button>
        )}
      </div>
    </header>
  );
});
