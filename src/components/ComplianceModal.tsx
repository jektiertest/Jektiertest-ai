import React, { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';

export type ComplianceDocType = 'privacy' | 'terms' | 'cookies' | null;

interface ComplianceModalProps {
  docType: ComplianceDocType;
  onClose: () => void;
}

export const ComplianceModal: React.FC<ComplianceModalProps> = ({ docType, onClose }) => {
  useEffect(() => {
    if (!docType) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [docType, onClose]);

  if (!docType) return null;

  const title =
    docType === 'privacy'
      ? 'Privacy & Multi-Tenant Data Protection Policy'
      : docType === 'terms'
      ? 'Terms of Service & Free-Tier Governance'
      : 'Cookie & Local Storage Preferences';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compliance-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#111C32] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#20C9C3]" />
            <h2 id="compliance-modal-title" className="text-sm font-bold text-slate-900 dark:text-white">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-3 text-xs text-slate-600 dark:text-[#A8B4C8] leading-relaxed max-h-[70vh] overflow-y-auto">
          {docType === 'privacy' && (
            <>
              <p>
                JEKTIER AI enforces strict multi-tenant data isolation across all enterprise partitions, agent execution telemetry, and communication channels.
              </p>
              <p>
                Google Workspace OAuth tokens remain strictly in-memory for the active session and are never persisted to browser storage. Server-side AI requests route exclusively through authorized proxy endpoints.
              </p>
              <p className="font-mono text-[11px] text-slate-500">
                Data Controller Contact: founder@jektier.ai · JEKTIER AI (Egypt & Global)
              </p>
            </>
          )}

          {docType === 'terms' && (
            <>
              <p>
                Platform operations adhere strictly to zero-billing free-tier governance. No paid third-party subscriptions or external API billing may be activated without explicit Platform Owner authorization.
              </p>
              <p>
                Sensitive workforce recruitments, Telegram allowlist updates, and destructive Google Workspace operations require explicit confirmation and are logged to the immutable security audit trail.
              </p>
            </>
          )}

          {docType === 'cookies' && (
            <>
              <p>
                JEKTIER AI uses strictly essential browser local storage (`jektier_lang`, `jektier_persona_id`, and theme preference) to preserve your RTL/LTR language, light/dark appearance, and workspace session preferences.
              </p>
              <p>
                No third-party advertising trackers or cross-site tracking cookies are used on this platform.
              </p>
            </>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-white/5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
