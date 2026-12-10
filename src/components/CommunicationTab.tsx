import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { CommunicationChannel } from '../types/index.ts';
import {
  MessageSquare,
  Send,
  Phone,
  Mail,
  Globe,
  Share2,
  Plus,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  Sparkles,
  Link as LinkIcon,
  Activity,
} from 'lucide-react';

interface CommunicationTabProps {
  channels: CommunicationChannel[];
  onOpenCreateModal: () => void;
  onDeleteChannel: (id: string) => Promise<void>;
  onPingChannel: (id: string) => Promise<{ message: string }>;
}

export const CommunicationTab: React.FC<CommunicationTabProps> = ({
  channels,
  onOpenCreateModal,
  onDeleteChannel,
  onPingChannel,
}) => {
  const { t } = useLanguage();
  const { canManageChannels } = useAuth();

  const [activeFilter, setActiveFilter] = useState('all');
  const [pingStatus, setPingStatus] = useState<Record<string, string>>({});
  const [pingingId, setPingingId] = useState<string | null>(null);

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'whatsapp': return MessageSquare;
      case 'telegram': return Send;
      case 'phone': return Phone;
      case 'email': return Mail;
      case 'website': return Globe;
      default: return Share2;
    }
  };

  const getSafeExternalHref = (value: string): string | null => {
    const trimmed = value.trim();
    const lower = trimmed.toLowerCase();
    if (
      lower.startsWith('javascript:') ||
      lower.startsWith('data:') ||
      lower.startsWith('vbscript:') ||
      lower.startsWith('file:')
    ) {
      return null;
    }
    if (trimmed.startsWith('+') || /^[0-9\s()-]{6,20}$/.test(trimmed)) {
      return `tel:${trimmed.replace(/\s+/g, '')}`;
    }
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return `mailto:${trimmed}`;
    }
    if (lower.startsWith('http://') || lower.startsWith('https://')) {
      return trimmed;
    }
    return `https://${trimmed}`;
  };

  const filteredChannels = channels.filter(c => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'api') return c.isApiIntegrated;
    if (activeFilter === 'links') return !c.isApiIntegrated;
    return c.channelType === activeFilter;
  });

  const handlePing = async (id: string) => {
    setPingingId(id);
    try {
      const res = await onPingChannel(id);
      setPingStatus(prev => ({ ...prev, [id]: res.message }));
    } catch (e: any) {
      setPingStatus(prev => ({ ...prev, [id]: e?.message || 'Handshake failed' }));
    } finally {
      setPingingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display text-slate-900 dark:text-[#F4F7FC]">
            {t.universalCommHub}
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-1">
            {t.universalCommDesc}
          </p>
        </div>

        {canManageChannels && (
          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.addChannel}</span>
          </button>
        )}
      </div>

      {/* Critical Distinction Notice (Directive Section 6) */}
      <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 flex items-start gap-3">
        <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 dark:text-[#A8B4C8] leading-relaxed">
          <p className="font-semibold text-slate-900 dark:text-white mb-0.5">
            {t.crucialDistinction}
          </p>
          <p>{t.crucialDistinctionDesc}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-mono">
            <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              Link Configured = External App Redirect (wa.me, t.me, tel:)
            </span>
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Connected = Authenticated Server-Side API Integration
            </span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#111C32] rounded-lg w-fit overflow-x-auto max-w-full">
        {['all', 'links', 'api', 'whatsapp', 'telegram', 'phone', 'email'].map(filter => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap capitalize ${
              activeFilter === filter
                ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-[#A8B4C8] hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {filter === 'all' ? 'All Channels' : filter === 'links' ? 'Contact Links' : filter === 'api' ? 'API Integrations' : filter}
          </button>
        ))}
      </div>

      {/* Channel Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredChannels.map(channel => {
          const Icon = getChannelIcon(channel.channelType);
          const isPinging = pingingId === channel.id;
          const pingResult = pingStatus[channel.id];

          return (
            <div
              key={channel.id}
              className="p-5 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] flex flex-col justify-between space-y-4 hover:border-slate-300 dark:hover:border-white/20 transition-all"
            >
              <div>
                {/* Header row: Icon, Name, Type */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[#648BFF] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-xs text-slate-900 dark:text-[#F4F7FC]">
                        {channel.channelName}
                      </h2>
                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase">
                        {channel.channelType}
                      </span>
                    </div>
                  </div>

                  {canManageChannels && (
                    <button
                      onClick={() => onDeleteChannel(channel.id)}
                      className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors"
                      title="Remove channel"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Contact Value */}
                <div className="mt-4 p-2.5 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <LinkIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-mono text-xs text-slate-700 dark:text-[#F4F7FC] truncate">
                      {channel.contactValue}
                    </span>
                  </div>
                  {(() => {
                    const safeHref = getSafeExternalHref(channel.contactValue);
                    return safeHref ? (
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noreferrer noopener"
                        aria-label={`Open ${channel.channelName} contact target`}
                        className="text-[#648BFF] hover:text-[#5277eb] shrink-0 p-1"
                        title="Open contact target"
                      >
                        <ExternalLink className="w-3.5 h-3.5 rtl:-scale-x-100" />
                      </a>
                    ) : null;
                  })()}
                </div>

                {/* Notes or Provider */}
                {channel.notes && (
                  <p className="mt-2 text-[11px] text-slate-500 dark:text-[#A8B4C8] leading-relaxed line-clamp-2">
                    {channel.notes}
                  </p>
                )}
              </div>

              {/* Status and Action Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs">
                {/* Status Indicator */}
                <div>
                  {channel.configurationStatus === 'connected' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t.apiConnected}</span>
                    </span>
                  ) : channel.configurationStatus === 'link_configured' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                      <LinkIcon className="w-3.5 h-3.5" />
                      <span>{t.linkConfigured}</span>
                    </span>
                  ) : channel.configurationStatus === 'auth_required' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{t.authRequired}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>{t.notConfigured}</span>
                    </span>
                  )}
                </div>

                <button
                  onClick={() => handlePing(channel.id)}
                  disabled={isPinging}
                  className="px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1"
                >
                  <Activity className="w-3 h-3 text-[#20C9C3]" />
                  <span>{isPinging ? t.loading : t.testPing}</span>
                </button>
              </div>

              {/* Ping feedback message */}
              {pingResult && (
                <div className="p-2 rounded bg-slate-100 dark:bg-[#090D18] text-[10px] font-mono text-slate-600 dark:text-[#A8B4C8] border border-slate-200 dark:border-white/5">
                  {pingResult}
                </div>
              )}
            </div>
          );
        })}
        {filteredChannels.length === 0 && (
          <div className="col-span-full p-8 text-center rounded-xl border border-dashed border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-[#A8B4C8]">
            No communication channels match the selected filter.
          </div>
        )}
      </div>
    </div>
  );
};
