import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { TelegramBotConfig } from '../types/index.ts';
import {
  Send,
  Shield,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Terminal,
  Play,
  UserCheck,
  Lock,
  Plus,
  Trash2,
  Clock,
  Sparkles,
} from 'lucide-react';

interface TelegramBotTabProps {
  config: TelegramBotConfig;
  onUpdateConfig: (updates: Partial<TelegramBotConfig>) => Promise<void>;
  onSendTestCommand: (command: string, senderChatId: string) => Promise<{ success: boolean; response: string; authorized: boolean }>;
  onResolveApproval: (id: string, action: 'approved' | 'rejected') => Promise<void>;
}

export const TelegramBotTab: React.FC<TelegramBotTabProps> = ({
  config,
  onUpdateConfig,
  onSendTestCommand,
  onResolveApproval,
}) => {
  const { t } = useLanguage();
  const { isOwnerSuperAdmin } = useAuth();

  const [activeChatId, setActiveChatId] = useState(config.ownerChatIdAllowlist[0] || '987654321');
  const [commandInput, setCommandInput] = useState('/status');
  const [terminalHistory, setTerminalHistory] = useState<
    { sender: string; command: string; response: string; authorized: boolean; time: string }[]
  >([
    {
      sender: '987654321',
      command: '/status',
      response: `🟢 JEKTIER AI Platform Status: NOMINAL\n• Active Tenants: 4\n• Free-Tier Strict Enforcement: ACTIVE (Zero Billing Guarantee)\n• Free Tokens Consumed: 14,250 / 1,000,000\n• Server Host: Google Cloud Run (Europe West)`,
      authorized: true,
      time: '22:50:00',
    },
  ]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [newChatIdInput, setNewChatIdInput] = useState('');
  const [botError, setBotError] = useState<string | null>(null);

  if (!isOwnerSuperAdmin) {
    return (
      <div className="p-12 text-center max-w-lg mx-auto space-y-4">
        <Lock className="w-12 h-12 text-red-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Restricted to Platform Owner Super Admin
        </h2>
        <p className="text-xs text-slate-500 dark:text-[#A8B4C8]">
          The Telegram Admin Bot architecture provides root-level control over multi-tenant infrastructure.
          Switch your RBAC Persona to Founder / Owner Super Admin to view this console.
        </p>
      </div>
    );
  }

  const handleSendCommand = async (cmdToSend?: string) => {
    const cmd = cmdToSend || commandInput;
    if (!cmd.trim()) return;

    setIsExecuting(true);
    try {
      const result = await onSendTestCommand(cmd.trim(), activeChatId);
      setTerminalHistory(prev => [
        ...prev,
        {
          sender: activeChatId,
          command: cmd.trim(),
          response: result.response,
          authorized: result.authorized,
          time: new Date().toLocaleTimeString(),
        },
      ]);
      setCommandInput('');
      setBotError(null);
    } catch (e: any) {
      setBotError(`Command failed: ${e?.message || e}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleAddChatId = async () => {
    if (!newChatIdInput.trim()) return;
    const clean = newChatIdInput.trim();
    if (config.ownerChatIdAllowlist.includes(clean)) return;

    setBotError(null);
    try {
      const updated = [...config.ownerChatIdAllowlist, clean];
      await onUpdateConfig({ ownerChatIdAllowlist: updated });
      setNewChatIdInput('');
    } catch (e: any) {
      setBotError(`Failed to update allowlist: ${e?.message || e}`);
    }
  };

  const handleRemoveChatId = async (idToRemove: string) => {
    if (config.ownerChatIdAllowlist.length <= 1) {
      setBotError('You must keep at least one Owner Telegram Chat ID in the allowlist.');
      return;
    }
    setBotError(null);
    const updated = config.ownerChatIdAllowlist.filter(id => id !== idToRemove);
    await onUpdateConfig({ ownerChatIdAllowlist: updated });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {botError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center justify-between gap-2"
        >
          <span>{botError}</span>
          <button
            type="button"
            onClick={() => setBotError(null)}
            className="text-xs font-semibold underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold font-display text-slate-900 dark:text-[#F4F7FC]">
          {t.telegramOwnerBot}
        </h1>
        <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-1">
          {t.telegramOwnerDesc}
        </p>
      </div>

      {/* Bot Configuration & Allowlist Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: Bot Connection Details */}
        <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#20C9C3]/10 text-[#20C9C3] flex items-center justify-center">
                <Send className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-bold text-xs text-slate-900 dark:text-[#F4F7FC]">
                  {config.botUsername}
                </h2>
                <span className="text-[10px] text-emerald-500 font-mono">
                  LISTENING · WEBHOOK ACTIVE
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              FREE TIER
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                Bot Token (Secured Server-Side)
              </span>
              <p className="font-mono text-xs text-slate-700 dark:text-slate-300">
                {config.maskedToken}
              </p>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                Webhook Callback Endpoint
              </span>
              <p className="font-mono text-[11px] text-slate-600 dark:text-[#A8B4C8] truncate">
                {config.webhookUrl}
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: Owner Allowlist Manager */}
        <div className="lg:col-span-2 p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#648BFF]" />
              <h2 className="font-bold text-xs text-slate-900 dark:text-[#F4F7FC]">
                {t.botAllowlist}
              </h2>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-[#A8B4C8]">
              {t.ownerOnlyStrict}
            </span>
          </div>

          {/* List of Chat IDs */}
          <div className="space-y-2">
            {config.ownerChatIdAllowlist.map(chatId => (
              <div
                key={chatId}
                className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-100 dark:border-white/5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="font-mono font-medium text-slate-900 dark:text-white">
                    Telegram Chat ID: {chatId}
                  </span>
                  {chatId === '987654321' && (
                    <span className="text-[10px] text-slate-400"> (Founder Primary)</span>
                  )}
                </div>
                <button
                  onClick={() => handleRemoveChatId(chatId)}
                  className="text-slate-400 hover:text-red-500 transition-colors"
                  title="Remove from allowlist"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Add Chat ID input */}
          <div className="flex items-center gap-2 pt-2">
            <input
              type="text"
              placeholder="Enter numeric Telegram Chat ID (e.g. 556677889)..."
              value={newChatIdInput}
              onChange={e => setNewChatIdInput(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
            />
            <button
              onClick={handleAddChatId}
              className="px-3 py-1.5 text-xs font-medium text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors shrink-0"
            >
              Add to Allowlist
            </button>
          </div>
        </div>
      </div>

      {/* Sensitive Approvals Queue (High-Impact Operations) */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="font-bold text-xs text-slate-900 dark:text-[#F4F7FC]">
              {t.pendingApprovals}
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Directive: Sensitive actions require explicit Owner confirmation
          </span>
        </div>

        {config.pendingApprovals.filter(p => p.status === 'pending').length === 0 ? (
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#090D18] text-xs text-slate-500 text-center">
            No sensitive operations currently waiting for owner confirmation.
          </div>
        ) : (
          <div className="space-y-3">
            {config.pendingApprovals
              .filter(p => p.status === 'pending')
              .map(appr => (
                <div
                  key={appr.id}
                  className="p-4 rounded-lg border border-amber-500/20 bg-amber-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">
                        [{appr.id}]
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {appr.action}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded font-mono bg-red-500/10 text-red-500 uppercase">
                        {appr.riskLevel}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-[#A8B4C8]">
                      Target: {appr.targetTenant} · Requester: {appr.requestedBy}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onResolveApproval(appr.id, 'approved')}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                    >
                      {t.approve}
                    </button>
                    <button
                      onClick={() => onResolveApproval(appr.id, 'rejected')}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg transition-colors"
                    >
                      {t.reject}
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Interactive Telegram Bot Terminal Simulator */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#20C9C3]" />
            <h3 className="font-bold text-xs text-slate-900 dark:text-[#F4F7FC]">
              {t.terminalConsole}
            </h3>
          </div>

          {/* Test Sender Switcher: Test authorized ID vs unauthorized ID */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Simulate Sender ID:</span>
            <select
              value={activeChatId}
              onChange={e => setActiveChatId(e.target.value)}
              className="px-2 py-1 text-xs rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white font-mono"
            >
              <option value="987654321">987654321 (Authorized Founder ID)</option>
              <option value="356702277">356702277 (Secondary Authorized ID)</option>
              <option value="111222333">111222333 (Unauthorized Attacker ID)</option>
            </select>
          </div>
        </div>

        {/* Quick Command Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {['/status', '/tenants', '/agents', '/health', '/approvals'].map(cmd => (
            <button
              key={cmd}
              onClick={() => handleSendCommand(cmd)}
              className="px-2.5 py-1 text-[11px] font-mono rounded bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#F4F7FC] hover:border-[#648BFF] transition-colors"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Terminal Screen */}
        <div className="h-64 overflow-y-auto p-4 rounded-xl bg-[#090D18] text-slate-200 font-mono text-xs space-y-4 border border-slate-800">
          {terminalHistory.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>Sender Chat ID: {item.sender}</span>
                <span>{item.time}</span>
              </div>
              <p className="text-[#648BFF] font-semibold">&gt; {item.command}</p>
              <p className={`whitespace-pre-wrap leading-relaxed ${item.authorized ? 'text-emerald-400' : 'text-red-400'}`}>
                {item.response}
              </p>
            </div>
          ))}
        </div>

        {/* Command Input Box */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={commandInput}
            onChange={e => setCommandInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSendCommand()}
            placeholder={t.typeCommandPlaceholder}
            className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#648BFF]"
          />
          <button
            onClick={() => handleSendCommand()}
            disabled={isExecuting || !commandInput.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-xl transition-all disabled:opacity-50 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isExecuting ? t.loading : t.sendCommand}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
