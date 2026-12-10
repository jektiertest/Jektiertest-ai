import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { AIAgent } from '../types/index.ts';
import { X, Bot } from 'lucide-react';

interface CreateAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (agentData: Partial<AIAgent>) => Promise<void>;
}

export const CreateAgentModal: React.FC<CreateAgentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const { t } = useLanguage();
  const { currentTenantId } = useAuth();

  const [name, setName] = useState('');
  const [type, setType] = useState<AIAgent['type']>('customer_support');
  const [description, setDescription] = useState('');
  const [responsibilitiesText, setResponsibilitiesText] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [permissionLevel, setPermissionLevel] = useState<AIAgent['permissionLevel']>('read');
  const [humanEscalationPolicy, setHumanEscalationPolicy] = useState<AIAgent['humanEscalationPolicy']>('always_escalate_sensitive');
  const [toolsInput, setToolsInput] = useState('knowledge_base_search, human_escalation');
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
    if (!name.trim() || !systemPrompt.trim()) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const responsibilities = responsibilitiesText
        .split('\n')
        .map(r => r.trim())
        .filter(Boolean);

      const tools = toolsInput
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);

      await onSubmit({
        tenantId: currentTenantId,
        name: name.trim(),
        type,
        description: description.trim(),
        responsibilities: responsibilities.length > 0 ? responsibilities : ['Assist clients with prompt inquiries'],
        systemPrompt: systemPrompt.trim(),
        permissionLevel,
        humanEscalationPolicy,
        tools,
        modelTarget: 'gemini-4-hydrogen',
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(`Failed to deploy agent: ${err?.message || err}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-agent-modal-title"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#111C32] rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-[#20C9C3]" />
            <h2 id="create-agent-modal-title" className="text-sm font-bold text-slate-900 dark:text-white">
              {t.newAgent}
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
              <label htmlFor="agent-name" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Agent Name *
              </label>
              <input
                id="agent-name"
                type="text"
                required
                placeholder="e.g. VIP Roadside Triage Agent"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
              />
            </div>
            <div>
              <label htmlFor="agent-type" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Domain Specialization *
              </label>
              <select
                id="agent-type"
                value={type}
                onChange={e => setType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
              >
                <option value="customer_support">Customer Support Agent</option>
                <option value="sales_lead">Sales & Lead Qualification</option>
                <option value="appointment">Appointment & Scheduling</option>
                <option value="operations">Business Operations Agent</option>
                <option value="research">Research & Intelligence</option>
                <option value="marketing">Marketing Assistant</option>
                <option value="reporting">Reporting & Analytics</option>
                <option value="internal_assistant">Internal Company Assistant</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="agent-description" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Description & Purpose
            </label>
            <input
              id="agent-description"
              type="text"
              placeholder="e.g. Triage breakdowns and car rental modifications..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
            />
          </div>

          <div>
            <label htmlFor="agent-prompt" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              System Prompt & Instructions *
            </label>
            <textarea
              id="agent-prompt"
              rows={3}
              required
              placeholder="You are an expert AI concierge for AeroFleet Mobility. Always be calm, professional, and safety-focused..."
              value={systemPrompt}
              onChange={e => setSystemPrompt(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#648BFF]"
            />
          </div>

          <div>
            <label htmlFor="agent-responsibilities" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Defined Responsibilities (One per line)
            </label>
            <textarea
              id="agent-responsibilities"
              rows={2}
              placeholder="Verify rental agreement ID&#10;Assess breakdown severity&#10;Dispatch towing if needed"
              value={responsibilitiesText}
              onChange={e => setResponsibilitiesText(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="agent-permission" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Permission Level
              </label>
              <select
                id="agent-permission"
                value={permissionLevel}
                onChange={e => setPermissionLevel(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
              >
                <option value="read">Read Only (Informational)</option>
                <option value="execute">Execute (Can trigger tools)</option>
                <option value="admin_required">Admin Required (Needs Approval)</option>
              </select>
            </div>
            <div>
              <label htmlFor="agent-escalation" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Human Escalation Policy
              </label>
              <select
                id="agent-escalation"
                value={humanEscalationPolicy}
                onChange={e => setHumanEscalationPolicy(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white focus:outline-none focus:border-[#648BFF]"
              >
                <option value="always_escalate_sensitive">Always Escalate Sensitive/Accidents</option>
                <option value="escalate_on_negative_sentiment">Escalate on Negative Sentiment</option>
                <option value="auto_approve_routine">Auto-Approve Routine Requests</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="agent-tools" className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Authorized Tools (Comma separated)
            </label>
            <input
              id="agent-tools"
              type="text"
              placeholder="e.g. rental_db_lookup, towing_api, human_escalation"
              value={toolsInput}
              onChange={e => setToolsInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#648BFF]"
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
              className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#648BFF] to-[#20C9C3] hover:opacity-95 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? t.loading : 'Deploy Agent'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
