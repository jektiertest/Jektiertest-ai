import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { Tenant } from '../types/index.ts';
import { X, Building2 } from 'lucide-react';

interface CreateTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (tenantData: Partial<Tenant>) => Promise<void>;
}

export const CreateTenantModal: React.FC<CreateTenantModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const { t } = useLanguage();

  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [country, setCountry] = useState('Egypt');
  const [tier, setTier] = useState<Tenant['tier']>('Enterprise');
  const [adminEmail, setAdminEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !adminEmail.trim()) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await onSubmit({
        name: name.trim(),
        industry: industry.trim() || 'General Enterprise',
        country: country.trim() || 'Egypt',
        tier,
        adminEmail: adminEmail.trim(),
        notes: notes.trim(),
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(`Failed to create tenant: ${err?.message || err}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-tenant-modal-title"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#111C32] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#648BFF]" />
            <h2 id="create-tenant-modal-title" className="text-sm font-bold text-slate-900 dark:text-white">
              {t.provisionCompany}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
          {errorMsg && (
            <div role="alert" className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500">
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="tenant-name" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Company / Tenant Name *
            </label>
            <input
              id="tenant-name"
              type="text"
              required
              placeholder="e.g. Nile Logistics International"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="tenant-industry" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Industry Domain
              </label>
              <input
                id="tenant-industry"
                type="text"
                placeholder="e.g. Fleet Rental, Logistics"
                value={industry}
                onChange={e => setIndustry(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
              />
            </div>
            <div>
              <label htmlFor="tenant-country" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Country / Region
              </label>
              <input
                id="tenant-country"
                type="text"
                placeholder="e.g. Egypt / EMEA"
                value={country}
                onChange={e => setCountry(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="tenant-admin-email" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Initial Administrator Email *
              </label>
              <input
                id="tenant-admin-email"
                type="email"
                required
                placeholder="admin@company.com"
                value={adminEmail}
                onChange={e => setAdminEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
              />
            </div>
            <div>
              <label htmlFor="tenant-tier" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Subscription Tier
              </label>
              <select
                id="tenant-tier"
                value={tier}
                onChange={e => setTier(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
              >
                <option value="Enterprise">Enterprise (10,000 runs/mo)</option>
                <option value="Scale">Scale (5,000 runs/mo)</option>
                <option value="Starter">Starter (1,000 runs/mo)</option>
                <option value="Free Sandbox">Free Sandbox (500 runs/mo)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="tenant-notes" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Operational Notes & Objectives
            </label>
            <textarea
              id="tenant-notes"
              rows={2}
              placeholder="Describe business use-case, SLA targets, or international benchmark requirements..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-[#A8B4C8] hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? t.loading : 'Provision Partition'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
