import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { CommunicationChannel } from '../types/index.ts';
import { X, Share2 } from 'lucide-react';

interface CreateChannelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (channelData: Partial<CommunicationChannel>) => Promise<void>;
}

export const CreateChannelModal: React.FC<CreateChannelModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const { t } = useLanguage();
  const { currentTenantId } = useAuth();

  const [channelType, setChannelType] = useState<CommunicationChannel['channelType']>('whatsapp');
  const [channelName, setChannelName] = useState('');
  const [contactValue, setContactValue] = useState('');
  const [displayLabel, setDisplayLabel] = useState('');
  const [isApiIntegrated, setIsApiIntegrated] = useState(false);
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
    if (!channelName.trim() || !contactValue.trim()) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await onSubmit({
        tenantId: currentTenantId,
        channelType,
        channelName: channelName.trim(),
        contactValue: contactValue.trim(),
        displayLabel: displayLabel.trim() || channelName.trim(),
        isApiIntegrated,
        configurationStatus: isApiIntegrated ? 'auth_required' : 'link_configured',
        visibility: 'public',
        displayOrder: 1,
        notes: notes.trim(),
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(`Failed to add channel: ${err?.message || err}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-channel-modal-title"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#111C32] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#648BFF]" />
            <h2 id="create-channel-modal-title" className="text-sm font-bold text-slate-900 dark:text-white">
              {t.addChannel}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="channel-type" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Channel Type *
              </label>
              <select
                id="channel-type"
                value={channelType}
                onChange={e => setChannelType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
              >
                <option value="whatsapp">WhatsApp</option>
                <option value="telegram">Telegram</option>
                <option value="phone">Phone / Direct Line</option>
                <option value="email">Email Address</option>
                <option value="messenger">Facebook Messenger</option>
                <option value="website">Website / Portal</option>
                <option value="linkedin">LinkedIn</option>
                <option value="youtube">YouTube</option>
                <option value="tiktok">TikTok</option>
                <option value="custom">Custom Channel</option>
              </select>
            </div>
            <div>
              <label htmlFor="channel-display-label" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Display Label
              </label>
              <input
                id="channel-display-label"
                type="text"
                placeholder="e.g. VIP Roadside Support"
                value={displayLabel}
                onChange={e => setDisplayLabel(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="channel-name" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Internal Channel Name *
            </label>
            <input
              id="channel-name"
              type="text"
              required
              placeholder="e.g. Cairo Airport 24/7 Dispatch"
              value={channelName}
              onChange={e => setChannelName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
            />
          </div>

          <div>
            <label htmlFor="channel-contact" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Contact URL or Phone Number *
            </label>
            <input
              id="channel-contact"
              type="text"
              required
              placeholder="e.g. +201000987654 or https://t.me/AeroFleetBot"
              value={contactValue}
              onChange={e => setContactValue(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#648BFF]"
            />
          </div>

          {/* Integration Type Distinction (Section 6 Directive) */}
          <div className="p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] space-y-2">
            <span className="font-semibold text-slate-900 dark:text-white block">
              Architectural Classification
            </span>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="apiMode"
                  checked={!isApiIntegrated}
                  onChange={() => setIsApiIntegrated(false)}
                />
                <span>Contact Link (Direct External Redirect)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="apiMode"
                  checked={isApiIntegrated}
                  onChange={() => setIsApiIntegrated(true)}
                />
                <span>API Integration (Webhook / Cloud API)</span>
              </label>
            </div>
            <p className="text-[10px] text-slate-500">
              {isApiIntegrated
                ? 'Will be flagged as "Authentication Required" until backend credentials & webhooks are validated.'
                : 'Will be flagged as "Link Configured". Immediately clickable by users.'}
            </p>
          </div>

          <div>
            <label htmlFor="channel-notes" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Configuration Notes
            </label>
            <textarea
              id="channel-notes"
              rows={2}
              placeholder="e.g. Verified with Meta Business Manager WhatsApp number..."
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
              {isSubmitting ? t.loading : 'Save Channel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
