import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { AIAgent, AgentExecution } from '../types/index.ts';
import {
  Bot,
  Play,
  Clock,
  Zap,
  ShieldAlert,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Sliders,
  History,
  Terminal,
} from 'lucide-react';

interface AgentsTabProps {
  agents: AIAgent[];
  executions: AgentExecution[];
  onOpenCreateModal: () => void;
  onExecuteAgent: (agentId: string, prompt: string) => Promise<{ execution: AgentExecution; isSimulated: boolean }>;
}

export const AgentsTab: React.FC<AgentsTabProps> = ({
  agents,
  executions,
  onOpenCreateModal,
  onExecuteAgent,
}) => {
  const { t } = useLanguage();
  const { canManageAgents } = useAuth();

  const [selectedAgentId, setSelectedAgentId] = useState<string>(agents[0]?.id || '');
  const [promptInput, setPromptInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'execute' | 'history' | 'config'>('execute');

  const selectedAgent = agents.find(a => a.id === selectedAgentId) || agents[0];
  const agentExecutions = executions.filter(e => e.agentId === selectedAgent?.id);

  const samplePrompts = [
    'Customer on Cairo-Alex Desert Road reporting flat tire on rental SUV (Toyota Fortuner, Plate: 482-XYZ). Safe on shoulder, spare tire in trunk.',
    'B2B enterprise inquiry from multinational logistics firm requesting quote for 35 hybrid commercial sedans in Cairo & Giza.',
    'Customs clearance inquiry regarding Advance Cargo Information (ACID) validation for Alexandria Port container dispatch.',
    'Urgent emergency triage: Renter involved in low-speed collision near 6th of October City. No injuries, police report requested.',
  ];

  const handleExecute = async () => {
    if (!selectedAgent || !promptInput.trim()) return;
    setIsRunning(true);
    try {
      await onExecuteAgent(selectedAgent.id, promptInput.trim());
      setPromptInput('');
    } catch (e: any) {
      alert(`Agent execution failed: ${e?.message || e}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display text-slate-900 dark:text-[#F4F7FC]">
            {t.agentsEngine}
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-1">
            {t.agentsEngineDesc}
          </p>
        </div>

        {canManageAgents && (
          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#648BFF] hover:bg-[#5277eb] rounded-lg transition-colors shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.newAgent}</span>
          </button>
        )}
      </div>

      {/* Main Grid: Left Agent Selector, Right Interactive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Agent Selector List */}
        <div className="space-y-2">
          {agents.map(agent => {
            const isSelected = agent.id === selectedAgent?.id;
            return (
              <div
                key={agent.id}
                onClick={() => setSelectedAgentId(agent.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[#648BFF] bg-blue-50/30 dark:bg-[#18243B] shadow-sm'
                    : 'border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] hover:border-slate-300 dark:hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className={`w-4 h-4 ${isSelected ? 'text-[#648BFF]' : 'text-[#20C9C3]'}`} />
                    <span className="font-semibold text-xs text-slate-900 dark:text-[#F4F7FC]">
                      {agent.name}
                    </span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    ACTIVE
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-[#A8B4C8] mt-2 line-clamp-2">
                  {agent.description}
                </p>

                <div className="mt-3 pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                  <span>Runs: {agent.executionCount}</span>
                  <span>{agent.modelTarget}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Execution Console & Configuration */}
        {selectedAgent && (
          <div className="lg:col-span-2 space-y-4">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-white/8 bg-white dark:bg-[#111C32] space-y-6">
              {/* Agent Title & Mode Tabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-[#F4F7FC]">
                    {selectedAgent.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-[#A8B4C8] mt-0.5">
                    Model: <span className="font-mono text-[#648BFF]">{selectedAgent.modelTarget}</span> · Permissions: <span className="font-mono text-purple-400">{selectedAgent.permissionLevel}</span>
                  </p>
                </div>

                {/* Subtabs */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#090D18] rounded-lg">
                  <button
                    onClick={() => setActiveTab('execute')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1 ${
                      activeTab === 'execute'
                        ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-[#A8B4C8]'
                    }`}
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Execute</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('config')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1 ${
                      activeTab === 'config'
                        ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-[#A8B4C8]'
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Instructions</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('history')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1 ${
                      activeTab === 'history'
                        ? 'bg-white dark:bg-[#18243B] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-[#A8B4C8]'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>History ({agentExecutions.length})</span>
                  </button>
                </div>
              </div>

              {/* TAB 1: Live Execution Console */}
              {activeTab === 'execute' && (
                <div className="space-y-4">
                  {/* Sample prompt quick fills */}
                  <div>
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-2 block">
                      Quick Sample Scenarios:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {samplePrompts.map((p, idx) => (
                        <button
                          key={idx}
                          onClick={() => setPromptInput(p)}
                          className="px-2.5 py-1 text-[11px] rounded bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#648BFF] transition-colors truncate max-w-xs"
                          title={p}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Input Textarea */}
                  <div>
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">
                      {t.runAgentPrompt}
                    </label>
                    <textarea
                      rows={3}
                      value={promptInput}
                      onChange={e => setPromptInput(e.target.value)}
                      placeholder={t.inputPromptPlaceholder}
                      className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D18] text-slate-900 dark:text-[#F4F7FC] focus:outline-none focus:border-[#648BFF]"
                    />
                  </div>

                  {/* Execute Button */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <Sparkles className="w-3.5 h-3.5 text-[#20C9C3]" />
                      <span>Free-Tier Server Proxy (Gemini 4 Hydrogen)</span>
                    </div>

                    <button
                      onClick={handleExecute}
                      disabled={isRunning || !promptInput.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#648BFF] to-[#20C9C3] hover:opacity-95 rounded-lg transition-all disabled:opacity-50 shadow-sm"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{isRunning ? t.loading : t.executeWithGemini}</span>
                    </button>
                  </div>

                  {/* Latest Execution Output Highlight */}
                  {agentExecutions[0] && (
                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/5 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          Latest Execution Output:
                        </span>
                        <div className="flex items-center gap-3 text-slate-500 font-mono text-[11px]">
                          <span>{agentExecutions[0].latencyMs}ms</span>
                          <span>{agentExecutions[0].tokensUsed} tokens</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              agentExecutions[0].status === 'success'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {agentExecutions[0].status.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-white/8 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed font-mono">
                        {agentExecutions[0].outputResult}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: Agent Configuration & Responsibilities */}
              {activeTab === 'config' && (
                <div className="space-y-4 text-xs">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                      {t.systemPrompt}
                    </h3>
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D18] border border-slate-200 dark:border-white/8 font-mono text-slate-700 dark:text-[#A8B4C8] whitespace-pre-wrap leading-relaxed">
                      {selectedAgent.systemPrompt}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                      Defined Core Responsibilities
                    </h3>
                    <ul className="space-y-1.5 list-disc list-inside text-slate-600 dark:text-[#A8B4C8]">
                      {selectedAgent.responsibilities.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                      {t.toolsAuthorized}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedAgent.tools.map((tool, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 rounded bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-mono text-[11px] text-[#648BFF]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                      {t.humanEscalation}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400">
                      Policy: <span className="font-mono text-amber-500">{selectedAgent.humanEscalationPolicy}</span>
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 3: Execution History */}
              {activeTab === 'history' && (
                <div className="space-y-3">
                  {agentExecutions.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">
                      No executions recorded for this agent yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {agentExecutions.map(exec => (
                        <div
                          key={exec.id}
                          className="p-3 rounded-lg border border-slate-200 dark:border-white/8 bg-slate-50 dark:bg-[#090D18] text-xs space-y-2"
                        >
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span className="font-mono">{exec.timestamp}</span>
                            <div className="flex items-center gap-2 font-mono">
                              <span>{exec.latencyMs}ms</span>
                              <span>{exec.tokensUsed} tokens</span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  exec.status === 'success'
                                    ? 'text-emerald-500'
                                    : 'text-amber-500'
                                }`}
                              >
                                {exec.status.toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <p className="text-slate-800 dark:text-slate-200 font-medium">
                            <span className="text-slate-400">Input: </span>
                            {exec.inputPrompt}
                          </p>
                          <p className="text-slate-600 dark:text-[#A8B4C8] whitespace-pre-wrap font-mono text-[11px]">
                            {exec.outputResult}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
