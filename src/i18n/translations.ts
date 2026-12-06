import { SupportedLanguage } from '../types/index.ts';

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  ownerBadge: string;
  freeTierActive: string;
  roleSwitcher: string;
  switchRole: string;
  activeRole: string;
  allCompanies: string;
  tenantIsolationEnforced: string;

  // Nav
  navOverview: string;
  navTenants: string;
  navCommunication: string;
  navAgents: string;
  navWorkforce: string;
  navTelegram: string;
  navIntegrations: string;
  navAudit: string;
  navFinancialGuard: string;
  navWorkspace: string;
  navMaps: string;

  // Workforce OS
  internalWorkforceEnv: string;
  tenantWorkforceEnv: string;
  orgHierarchyView: string;
  workforceDirectoryView: string;
  taskDelegationView: string;
  hrRecruitmentView: string;
  aiGeneralManager: string;
  planDirective: string;
  founderDirectivePlaceholder: string;
  delegationChain: string;
  proposalsCount: string;
  approveRecruit: string;
  rejectProposal: string;
  departmentsCount: string;
  activeTasks: string;

  // Overview
  totalTenants: string;
  activeAIAgents: string;
  commChannels: string;
  freeTierUsage: string;
  billingProtectionActive: string;
  zeroChargesGuarantee: string;
  hertzBenchmarkNotice: string;
  recentExecutions: string;
  quickActions: string;
  newCompany: string;
  newAgent: string;
  newChannel: string;

  // Tenants
  companyManagement: string;
  companyManagementDesc: string;
  provisionCompany: string;
  filterIndustry: string;
  tenantDetails: string;
  tier: string;
  country: string;
  aiQuotaUsed: string;
  statusActive: string;
  statusSuspended: string;

  // Communication
  universalCommHub: string;
  universalCommDesc: string;
  crucialDistinction: string;
  crucialDistinctionDesc: string;
  linkConfigured: string;
  apiConnected: string;
  authRequired: string;
  connectionError: string;
  notConfigured: string;
  testPing: string;
  addChannel: string;

  // Agents
  agentsEngine: string;
  agentsEngineDesc: string;
  runAgentPrompt: string;
  inputPromptPlaceholder: string;
  executeWithGemini: string;
  systemPrompt: string;
  toolsAuthorized: string;
  humanEscalation: string;
  executionHistory: string;
  latency: string;
  tokens: string;

  // Telegram
  telegramOwnerBot: string;
  telegramOwnerDesc: string;
  botAllowlist: string;
  ownerOnlyStrict: string;
  terminalConsole: string;
  typeCommandPlaceholder: string;
  sendCommand: string;
  pendingApprovals: string;
  approve: string;
  reject: string;

  // Integrations
  integrationsTitle: string;
  integrationsDesc: string;
  freeTierOnly: string;

  // Audit
  auditLogsTitle: string;
  auditLogsDesc: string;
  actor: string;
  severity: string;
  timestamp: string;

  // Financial Guard
  financialRulesTitle: string;
  financialRulesDesc: string;
  mandatoryFreeTier: string;
  tenGoldenRules: string;

  // Buttons & Common
  save: string;
  cancel: string;
  close: string;
  delete: string;
  edit: string;
  view: string;
  search: string;
  refresh: string;
  loading: string;
}

export const translations: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    appName: 'JEKTIER AI',
    tagline: 'International AI Enterprise & Multi-Tenant SaaS Platform',
    ownerBadge: 'Owner Super Admin',
    freeTierActive: '100% Free-Tier Mode (Zero Billing)',
    roleSwitcher: 'RBAC Persona Preview',
    switchRole: 'Switch Persona',
    activeRole: 'Active Role',
    allCompanies: 'All Registered Companies',
    tenantIsolationEnforced: 'Strict Tenant Data Isolation Active',

    navOverview: 'Platform Overview',
    navTenants: 'Companies & Tenants',
    navCommunication: 'Universal Comms Hub',
    navAgents: 'AI Workforce OS',
    navWorkforce: 'AI Workforce OS',
    navTelegram: 'Telegram Owner Bot',
    navIntegrations: 'Integrations Catalog',
    navAudit: 'Security & Audit Logs',
    navFinancialGuard: 'Free-Tier Guard',
    navWorkspace: 'Google Workspace',
    navMaps: 'Google Maps Ops',

    internalWorkforceEnv: 'JEKTIER AI Internal Workforce',
    tenantWorkforceEnv: 'Subscribing Tenant Workforces',
    orgHierarchyView: 'Org Hierarchy & Tree',
    workforceDirectoryView: 'Specialist Directory',
    taskDelegationView: 'Task Delegation & GM Planner',
    hrRecruitmentView: 'HR Audits & Recruitment',
    aiGeneralManager: 'AI General Manager',
    planDirective: 'Plan Directive (Gemini 4 Hydrogen)',
    founderDirectivePlaceholder: 'Enter strategic directive for AI General Manager (e.g. Audit Q1 European fleet roadside SLAs)...',
    delegationChain: 'Delegation Chain',
    proposalsCount: 'Pending HR Proposals',
    approveRecruit: 'Approve & Activate Agent',
    rejectProposal: 'Decline Proposal',
    departmentsCount: 'Active Departments',
    activeTasks: 'Active Tasks',

    totalTenants: 'Total Enterprise Tenants',
    activeAIAgents: 'Active Autonomous Agents',
    commChannels: 'Configured Channels',
    freeTierUsage: 'Free Token Consumption',
    billingProtectionActive: 'Billing Protection Enforced',
    zeroChargesGuarantee: 'Zero-Credit & Zero-Billing Guarantee active. No paid APIs invoked.',
    hertzBenchmarkNotice: 'Benchmark Reference: International enterprise mobility and fleet standards (Hertz benchmarked). No unverified contractual endorsement claimed.',
    recentExecutions: 'Recent Agent Execution Telemetry',
    quickActions: 'Owner Quick Actions',
    newCompany: 'Provision Company',
    newAgent: 'Deploy Agent',
    newChannel: 'Add Contact Channel',

    companyManagement: 'Enterprise Company & Tenant Administration',
    companyManagementDesc: 'Isolated customer organizations with independent dashboards, users, workflows, and custom configurations.',
    provisionCompany: 'Provision New Company',
    filterIndustry: 'Filter Industry',
    tenantDetails: 'Tenant Partition Details',
    tier: 'Subscription Tier',
    country: 'Country / Region',
    aiQuotaUsed: 'AI Quota Allocated',
    statusActive: 'Active & Nominal',
    statusSuspended: 'Suspended by Owner',

    universalCommHub: 'Universal Communication Hub',
    universalCommDesc: 'Centrally orchestrate omni-channel customer touchpoints across messaging, telephone, email, and social networks.',
    crucialDistinction: 'Critical Architectural Notice: Contact Link vs. API Integration',
    crucialDistinctionDesc: 'A contact link is NOT an API integration. Contact links allow users to open external apps (wa.me, t.me, tel:). True API integrations require official API keys, webhooks, and permissions.',
    linkConfigured: 'Link Configured',
    apiConnected: 'API Connected',
    authRequired: 'Auth Required',
    connectionError: 'Connection Error',
    notConfigured: 'Not Configured',
    testPing: 'Test Handshake',
    addChannel: 'Add Communication Channel',

    agentsEngine: 'AI Agents & Business Automation Engine',
    agentsEngineDesc: 'Deploy domain-specific autonomous AI workers powered by Google Gemini 4 Hydrogen within strict company data boundaries.',
    runAgentPrompt: 'Test Live Agent Execution',
    inputPromptPlaceholder: 'Enter a realistic customer inquiry or operational event...',
    executeWithGemini: 'Execute Agent (Gemini 4 Hydrogen)',
    systemPrompt: 'System Prompt & Instructions',
    toolsAuthorized: 'Authorized Tools',
    humanEscalation: 'Human Escalation Policy',
    executionHistory: 'Live Execution Logs',
    latency: 'Latency',
    tokens: 'Tokens Consumed',

    telegramOwnerBot: 'Telegram Owner Admin Bot Console',
    telegramOwnerDesc: 'Dedicated private control bot for the JEKTIER AI Founder with strict Telegram user ID allowlist verification.',
    botAllowlist: 'Owner Telegram ID Allowlist',
    ownerOnlyStrict: 'Restricted Strictly to Authorized Founder User IDs',
    terminalConsole: 'Interactive Bot Terminal Simulator',
    typeCommandPlaceholder: 'Type command (e.g. /status, /tenants, /health, /agents, /approvals)...',
    sendCommand: 'Send Command',
    pendingApprovals: 'Pending Owner Approvals (High-Impact Actions)',
    approve: 'Approve & Execute',
    reject: 'Reject',

    integrationsTitle: 'Integrations Framework & Service Connectors',
    integrationsDesc: 'Secure server-side API connectors with clear lifecycle states. Never exposes credentials to client browsers.',
    freeTierOnly: 'Verified 100% Free Tier Compatible',

    auditLogsTitle: 'Security & Administrative Audit Logs',
    auditLogsDesc: 'Immutable record of platform operations, access checks, tenant provisioning, and bot commands.',
    actor: 'Actor',
    severity: 'Severity',
    timestamp: 'Timestamp',

    financialRulesTitle: 'Non-Negotiable Free-Tier Financial Directives',
    financialRulesDesc: 'Zero-billing enforcement engine ensuring JEKTIER AI operates entirely within free allowances.',
    mandatoryFreeTier: 'Mandatory Free-Tier Protocol',
    tenGoldenRules: 'The 10 Non-Negotiable Financial Rules',

    save: 'Save Changes',
    cancel: 'Cancel',
    close: 'Close',
    delete: 'Delete',
    edit: 'Edit',
    view: 'View',
    search: 'Search...',
    refresh: 'Refresh',
    loading: 'Processing...',
  },

  ar: {
    appName: 'جكتير للذكاء الاصطناعي',
    tagline: 'منصة برمجيات الذكاء الاصطناعي الدولية متعددة الشركات',
    ownerBadge: 'المالك والمشرف العام (Owner Super Admin)',
    freeTierActive: 'الوضع المجاني 100% (بدون فواتير)',
    roleSwitcher: 'معاينة الأدوار والصلاحيات (RBAC)',
    switchRole: 'تبديل الدور',
    activeRole: 'الدور النشط',
    allCompanies: 'كافة الشركات المسجلة',
    tenantIsolationEnforced: 'عزل بيانات الشركات مفعل بشكل صارم',

    navOverview: 'نظرة عامة على المنصة',
    navTenants: 'إدارة الشركات والمستأجرين',
    navCommunication: 'مركز الاتصالات الشامل',
    navAgents: 'نظام إدارة القوى العاملة الذكية',
    navWorkforce: 'نظام إدارة القوى العاملة الذكية',
    navTelegram: 'بوت تليجرام للمالك',
    navIntegrations: 'كتالوج التكاملات',
    navAudit: 'سجلات الأمان والتدقيق',
    navFinancialGuard: 'حارس الخطة المجانية',
    navWorkspace: 'جوجل وورك سبيس',
    navMaps: 'خرائط جوجل والعمليات',

    internalWorkforceEnv: 'القوى العاملة الذكية الداخلية لجكتير',
    tenantWorkforceEnv: 'قوى العمل الذكية للشركات المشتركة',
    orgHierarchyView: 'الهيكل التنظيمي والشجرة الإدارية',
    workforceDirectoryView: 'دليل الوكلاء المتخصصين',
    taskDelegationView: 'تفويض المهام وتخطيط المدير العام',
    hrRecruitmentView: 'تدقيق الموارد البشرية والتوظيف',
    aiGeneralManager: 'المدير العام للذكاء الاصطناعي',
    planDirective: 'تخطيط التوجيه (Gemini 4 Hydrogen)',
    founderDirectivePlaceholder: 'أدخل توجيهاً استراتيجياً للمدير العام (مثال: تدقيق اتفاقيات خدمة المساعدة على الطرق)...',
    delegationChain: 'سلسلة التفويض',
    proposalsCount: 'مقترحات التوظيف المعلقة',
    approveRecruit: 'موافقة وتفعيل الوكيل',
    rejectProposal: 'رفض المقترح',
    departmentsCount: 'الأقسام النشطة',
    activeTasks: 'المهام النشطة',

    totalTenants: 'إجمالي الشركات المسجلة',
    activeAIAgents: 'وكلاء الذكاء الاصطناعي النشطون',
    commChannels: 'قنوات الاتصال المهيأة',
    freeTierUsage: 'استهلاك التوكنز المجانية',
    billingProtectionActive: 'حماية الفوترة مفعلة',
    zeroChargesGuarantee: 'ضمان عدم فرض أي تكاليف أو اشتراكات مدفوعة. استخدام حصري للحصص المجانية.',
    hertzBenchmarkNotice: 'المرجع المقارن: معايير أساطيل وتأجير السيارات الدولية (هيرتز كمعيار قياسي). لا توجد شراكة تعاقدية معلنة.',
    recentExecutions: 'أحدث عمليات تنفيذ الوكلاء',
    quickActions: 'إجراءات المالك السريعة',
    newCompany: 'تهيئة شركة جديدة',
    newAgent: 'إطلاق وكيل ذكي',
    newChannel: 'إضافة قناة اتصال',

    companyManagement: 'إدارة الشركات ومستأجري النظام (Multi-Tenant)',
    companyManagementDesc: 'حسابات مستقلة لكل شركة مع لوحة تحكم ومستخدمين ووكلاء ذكاء اصطناعي وإعدادات معزولة بالكامل.',
    provisionCompany: 'تهيئة شركة جديدة',
    filterIndustry: 'تصفية حسب القطاع',
    tenantDetails: 'تفاصيل قسم الشركة',
    tier: 'باقة الاشتراك',
    country: 'الدولة / الإقليم',
    aiQuotaUsed: 'حصة الذكاء الاصطناعي',
    statusActive: 'نشط ويعمل بشكل طبيعي',
    statusSuspended: 'معلق بقرار من المالك',

    universalCommHub: 'مركز الاتصالات الشامل (Universal Hub)',
    universalCommDesc: 'إدارة موحدة لنقاط الاتصال مع العملاء عبر تطبيقات المراسلة والهاتف والبريد والشبكات الاجتماعية.',
    crucialDistinction: 'تنبيه معماري حاسم: رابط الاتصال ليس تكاملاً برمجياً (API)',
    crucialDistinctionDesc: 'رابط الاتصال (مثل wa.me أو t.me) يفتح التطبيق الخارجي فقط. التكامل البرمجي الحقيقي يتطلب مصادقة وواجهات برمجة رسمية وWebhooks.',
    linkConfigured: 'رابط مهيأ',
    apiConnected: 'تكامل API متصل',
    authRequired: 'مطلوب مصادقة',
    connectionError: 'خطأ في الاتصال',
    notConfigured: 'غير مهيأ',
    testPing: 'اختبار الاتصال',
    addChannel: 'إضافة قناة اتصال',

    agentsEngine: 'محرك وكلاء الذكاء الاصطناعي والأتمتة',
    agentsEngineDesc: 'نشر وكلاء أذكياء متخصصين مدعومين بنموذج Google Gemini 4 Hydrogen ضمن حدود بيانات كل شركة.',
    runAgentPrompt: 'اختبار تشغيل الوكيل مباشرة',
    inputPromptPlaceholder: 'أدخل استفسار عميل واقعي أو حدثاً تشغيلياً...',
    executeWithGemini: 'تنفيذ بواسطة Gemini 4 Hydrogen',
    systemPrompt: 'التعليمات والتوجيهات النظامية',
    toolsAuthorized: 'الأدوات المصرح بها',
    humanEscalation: 'سياسة التصعيد البشري',
    executionHistory: 'سجل العمليات المباشرة',
    latency: 'زمن الاستجابة',
    tokens: 'التوكنز المستهلكة',

    telegramOwnerBot: 'منصة تحكم بوت تليجرام المخصص للمالك',
    telegramOwnerDesc: 'بوت تحكم سري وخاص لمؤسس المنصة مع التحقق الصارم من معرف تليجرام المسموح به.',
    botAllowlist: 'قائمة معرفات المالك المعتمدة (Allowlist)',
    ownerOnlyStrict: 'مقيد حصرياً بمعرفات تليجرام المعتمدة للمؤسس',
    terminalConsole: 'محاكي طرفية أوامر البوت التفاعلية',
    typeCommandPlaceholder: 'اكتب أمراً (مثال: /status أو /tenants أو /health أو /approvals)...',
    sendCommand: 'إرسال الأمر',
    pendingApprovals: 'طلبات الموافقة المعلقة (العمليات الحساسة)',
    approve: 'موافقة وتنفيذ',
    reject: 'رفض الإجراء',

    integrationsTitle: 'إطار التكامل وموصلات الخدمات',
    integrationsDesc: 'موصلات برمجية آمنة على مستوى الخادم دون كشف أي مفاتيح سرية في المتصفح.',
    freeTierOnly: 'متوافق 100% مع الخطة المجانية',

    auditLogsTitle: 'سجلات الأمان والتدقيق الإداري',
    auditLogsDesc: 'سجل غير قابل للتعديل لجميع العمليات والتحقق الأمني وأوامر المالك.',
    actor: 'المنفّذ',
    severity: 'مستوى الأهمية',
    timestamp: 'التوقيت',

    financialRulesTitle: 'القواعد المالية غير القابلة للتفاوض (المجاني أولاً)',
    financialRulesDesc: 'محرك فرض عدم الفوترة لضمان عمل المنصة بالكامل داخل الحدود المجانية.',
    mandatoryFreeTier: 'بروتوكول الالتزام المجاني الإلزامي',
    tenGoldenRules: 'القواعد الذهبية العشر للتحكم المالي',

    save: 'حفظ التغييرات',
    cancel: 'إلغاء',
    close: 'إغلاق',
    delete: 'حذف',
    edit: 'تعديل',
    view: 'عرض',
    search: 'بحث...',
    refresh: 'تحديث',
    loading: 'جار المعالجة...',
  },

  it: {
    appName: 'JEKTIER AI',
    tagline: 'Piattaforma Internazionale AI Enterprise e Multi-Tenant SaaS',
    ownerBadge: 'Proprietario Super Admin',
    freeTierActive: 'Modalità 100% Gratuita (Zero Fatturazione)',
    roleSwitcher: 'Anteprima Ruoli RBAC',
    switchRole: 'Cambia Ruolo',
    activeRole: 'Ruolo Attivo',
    allCompanies: 'Tutte le Aziende Registrate',
    tenantIsolationEnforced: 'Isolamento Dati Multi-Tenant Attivo',

    navOverview: 'Panoramica Piattaforma',
    navTenants: 'Aziende e Tenant',
    navCommunication: 'Hub Comunicazione',
    navAgents: 'Sistema Forza Lavoro AI',
    navWorkforce: 'Sistema Forza Lavoro AI',
    navTelegram: 'Bot Telegram Proprietario',
    navIntegrations: 'Catalogo Integrazioni',
    navAudit: 'Sicurezza e Registro Audit',
    navFinancialGuard: 'Guardia Free-Tier',
    navWorkspace: 'Google Workspace',
    navMaps: 'Google Maps Ops',

    internalWorkforceEnv: 'Forza Lavoro Interna JEKTIER AI',
    tenantWorkforceEnv: 'Forza Lavoro Tenant Abbonati',
    orgHierarchyView: 'Gerarchia e Organigramma',
    workforceDirectoryView: 'Elenco Specialisti',
    taskDelegationView: 'Delegazione Compiti e Direttore Generale',
    hrRecruitmentView: 'Audit HR e Reclutamento',
    aiGeneralManager: 'Direttore Generale AI',
    planDirective: 'Pianifica Direttiva (Gemini 4 Hydrogen)',
    founderDirectivePlaceholder: 'Inserisci direttiva strategica per il Direttore Generale...',
    delegationChain: 'Catena di Delegazione',
    proposalsCount: 'Proposte HR in Sospeso',
    approveRecruit: 'Approva e Attiva Agente',
    rejectProposal: 'Rifiuta Proposta',
    departmentsCount: 'Dipartimenti Attivi',
    activeTasks: 'Compiti Attivi',

    totalTenants: 'Totale Tenant Aziendali',
    activeAIAgents: 'Agenti AI Autonomi Attivi',
    commChannels: 'Canali Configurati',
    freeTierUsage: 'Consumo Token Gratuiti',
    billingProtectionActive: 'Protezione Fatturazione Attiva',
    zeroChargesGuarantee: 'Garanzia zero addebiti. Utilizzo esclusivo delle quote gratuite.',
    hertzBenchmarkNotice: 'Benchmark: Standard internazionali di noleggio e mobilità aziendale (riferimento Hertz).',
    recentExecutions: 'Telemetria Esecuzioni Recenti',
    quickActions: 'Azioni Rapide Proprietario',
    newCompany: 'Registra Azienda',
    newAgent: 'Attiva Agente',
    newChannel: 'Aggiungi Canale',

    companyManagement: 'Gestione Aziende e Tenant',
    companyManagementDesc: 'Organizzazioni isolate con dashboard, utenti e flussi di lavoro indipendenti.',
    provisionCompany: 'Registra Nuova Azienda',
    filterIndustry: 'Filtra Settore',
    tenantDetails: 'Dettagli Tenant',
    tier: 'Piano di Abbonamento',
    country: 'Paese / Regione',
    aiQuotaUsed: 'Quota AI Assegnata',
    statusActive: 'Attivo e Operativo',
    statusSuspended: 'Sospeso dal Proprietario',

    universalCommHub: 'Hub di Comunicazione Universale',
    universalCommDesc: 'Coordina centralmente tutti i canali di contatto clienti.',
    crucialDistinction: 'Avviso Architetturale: Link di Contatto vs. Integrazione API',
    crucialDistinctionDesc: 'Un link di contatto NON è un\'integrazione API. Apre solo l\'app esterna. Le vere integrazioni API richiedono chiavi ufficiali e webhook.',
    linkConfigured: 'Link Configurato',
    apiConnected: 'API Connessa',
    authRequired: 'Autenticazione Richiesta',
    connectionError: 'Errore Connessione',
    notConfigured: 'Non Configurato',
    testPing: 'Test Connessione',
    addChannel: 'Aggiungi Canale',

    agentsEngine: 'Motore Agenti AI e Automazione',
    agentsEngineDesc: 'Implementa agenti specializzati basati su Google Gemini 4 Hydrogen entro i limiti di isolamento dati.',
    runAgentPrompt: 'Testa Esecuzione Agente',
    inputPromptPlaceholder: 'Inserisci una richiesta cliente o un evento operativo...',
    executeWithGemini: 'Esegui con Gemini 4 Hydrogen',
    systemPrompt: 'Istruzioni e Prompt di Sistema',
    toolsAuthorized: 'Strumenti Autorizzati',
    humanEscalation: 'Policy di Escalation Umana',
    executionHistory: 'Registro Esecuzioni',
    latency: 'Latenza',
    tokens: 'Token Consumati',

    telegramOwnerBot: 'Console Bot Telegram Proprietario',
    telegramOwnerDesc: 'Bot di comando privato per il fondatore con verifica rigorosa dell\'ID Telegram.',
    botAllowlist: 'Allowlist ID Telegram Proprietario',
    ownerOnlyStrict: 'Riservato Esclusivamente agli ID Autorizzati',
    terminalConsole: 'Simulatore Terminale Bot',
    typeCommandPlaceholder: 'Digita comando (/status, /tenants, /health, /approvals)...',
    sendCommand: 'Invia Comando',
    pendingApprovals: 'Approvazioni Proprietario in Sospeso',
    approve: 'Approva ed Esegui',
    reject: 'Rifiuta',

    integrationsTitle: 'Framework Integrazioni e Connettori',
    integrationsDesc: 'Connettori server-side sicuri senza esposizione di credenziali al browser.',
    freeTierOnly: '100% Compatibile con Piano Gratuito',

    auditLogsTitle: 'Sicurezza e Registro di Audit',
    auditLogsDesc: 'Registro immutabile di tutte le operazioni di piattaforma.',
    actor: 'Attore',
    severity: 'Gravità',
    timestamp: 'Data e Ora',

    financialRulesTitle: 'Regole Finanziarie Non Negoziabili',
    financialRulesDesc: 'Garanzia assoluta di costo zero e conformità al livello gratuito.',
    mandatoryFreeTier: 'Protocollo Free-Tier Obbligatorio',
    tenGoldenRules: 'Le 10 Regole Finanziarie',

    save: 'Salva Modifiche',
    cancel: 'Annulla',
    close: 'Chiudi',
    delete: 'Elimina',
    edit: 'Modifica',
    view: 'Visualizza',
    search: 'Cerca...',
    refresh: 'Aggiorna',
    loading: 'Elaborazione...',
  },

  de: {
    appName: 'JEKTIER AI',
    tagline: 'Internationale Enterprise AI & Multi-Tenant SaaS-Plattform',
    ownerBadge: 'Owner Super Admin',
    freeTierActive: '100% Kostenloser Modus (Keine Abrechnung)',
    roleSwitcher: 'RBAC-Rollen-Vorschau',
    switchRole: 'Rolle wechseln',
    activeRole: 'Aktive Rolle',
    allCompanies: 'Alle registrierten Mandanten',
    tenantIsolationEnforced: 'Strenge Datenisolation der Mandanten aktiv',

    navOverview: 'Plattformübersicht',
    navTenants: 'Unternehmen & Mandanten',
    navCommunication: 'Kommunikations-Hub',
    navAgents: 'KI-Workforce-Betriebssystem',
    navWorkforce: 'KI-Workforce-Betriebssystem',
    navTelegram: 'Telegram-Owner-Bot',
    navIntegrations: 'Integrationskatalog',
    navAudit: 'Sicherheits-Audit-Logs',
    navFinancialGuard: 'Free-Tier-Wächter',
    navWorkspace: 'Google Workspace',
    navMaps: 'Google Maps Ops',

    internalWorkforceEnv: 'Interne JEKTIER AI Belegschaft',
    tenantWorkforceEnv: 'Mandanten-Belegschaften',
    orgHierarchyView: 'Organisationshierarchie & Baum',
    workforceDirectoryView: 'Spezialisten-Verzeichnis',
    taskDelegationView: 'Aufgabendelegation & General Manager',
    hrRecruitmentView: 'HR-Audit & Rekrutierung',
    aiGeneralManager: 'KI-General-Manager',
    planDirective: 'Direktive planen (Gemini 4 Hydrogen)',
    founderDirectivePlaceholder: 'Strategische Direktive für den General Manager eingeben...',
    delegationChain: 'Delegationskette',
    proposalsCount: 'Ausstehende HR-Vorschläge',
    approveRecruit: 'Agent genehmigen & aktivieren',
    rejectProposal: 'Vorschlag ablehnen',
    departmentsCount: 'Aktive Abteilungen',
    activeTasks: 'Aktive Aufgaben',

    totalTenants: 'Mandanten gesamt',
    activeAIAgents: 'Aktive KI-Agenten',
    commChannels: 'Konfigurierte Kanäle',
    freeTierUsage: 'Kostenlose Token-Nutzung',
    billingProtectionActive: 'Abrechnungsschutz Aktiv',
    zeroChargesGuarantee: 'Garantie: Null Kosten, keine Aktivierung bezahlter Dienste.',
    hertzBenchmarkNotice: 'Benchmark: Internationale Flotten- und Mobilitätsstandards (Hertz als Referenz).',
    recentExecutions: 'Aktuelle Agenten-Ausführungen',
    quickActions: 'Schnellaktionen des Inhabers',
    newCompany: 'Mandant anlegen',
    newAgent: 'Agent starten',
    newChannel: 'Kanal hinzufügen',

    companyManagement: 'Unternehmens- & Mandantenverwaltung',
    companyManagementDesc: 'Isolierte Organisationen mit unabhängigen Dashboards, Benutzern und Workflows.',
    provisionCompany: 'Neues Unternehmen anlegen',
    filterIndustry: 'Branche filtern',
    tenantDetails: 'Mandantendetails',
    tier: 'Abonnement-Stufe',
    country: 'Land / Region',
    aiQuotaUsed: 'KI-Kontingent verbraucht',
    statusActive: 'Aktiv & Nominal',
    statusSuspended: 'Vom Inhaber pausiert',

    universalCommHub: 'Universeller Kommunikations-Hub',
    universalCommDesc: 'Zentrale Verwaltung aller Kundenkontaktpunkte über Messaging, Telefon und E-Mail.',
    crucialDistinction: 'Wichtiger Hinweis: Kontaktlink ist KEINE API-Integration',
    crucialDistinctionDesc: 'Ein Kontaktlink öffnet lediglich die externe App. Echte API-Integrationen erfordern offizielle API-Schlüssel und Webhooks.',
    linkConfigured: 'Link konfiguriert',
    apiConnected: 'API verbunden',
    authRequired: 'Authentifizierung nötig',
    connectionError: 'Verbindungsfehler',
    notConfigured: 'Nicht konfiguriert',
    testPing: 'Verbindung testen',
    addChannel: 'Kanal hinzufügen',

    agentsEngine: 'KI-Agenten & Automations-Engine',
    agentsEngineDesc: 'Fachspezifische KI-Agenten powered by Google Gemini 4 Hydrogen innerhalb sicherer Mandantengrenzen.',
    runAgentPrompt: 'Agenten live ausführen',
    inputPromptPlaceholder: 'Geben Sie eine Kundenanfrage oder einen Vorfall ein...',
    executeWithGemini: 'Mit Gemini 4 Hydrogen ausführen',
    systemPrompt: 'Systemanweisungen & Prompt',
    toolsAuthorized: 'Autorisierte Tools',
    humanEscalation: 'Menschliche Eskalationsrichtlinie',
    executionHistory: 'Ausführungsprotokolle',
    latency: 'Latenz',
    tokens: 'Verbrauchte Tokens',

    telegramOwnerBot: 'Telegram-Owner-Admin-Konsole',
    telegramOwnerDesc: 'Privater Steuerungs-Bot für den Gründer mit strenger User-ID-Allowlist.',
    botAllowlist: 'Owner-Telegram-ID-Allowlist',
    ownerOnlyStrict: 'Ausschließlich autorisierte Gründer-IDs zugelassen',
    terminalConsole: 'Interaktiver Bot-Terminal-Simulator',
    typeCommandPlaceholder: 'Befehl eingeben (/status, /tenants, /health, /approvals)...',
    sendCommand: 'Befehl senden',
    pendingApprovals: 'Ausstehende Freigaben des Inhabers',
    approve: 'Freigeben & Ausführen',
    reject: 'Ablehnen',

    integrationsTitle: 'Integrations-Framework',
    integrationsDesc: 'Sichere serverseitige Konnektoren ohne Offenlegung von Geheimnissen im Browser.',
    freeTierOnly: '100% kompatibel mit kostenlosem Tarif',

    auditLogsTitle: 'Sicherheits- & Revisionsprotokolle',
    auditLogsDesc: 'Unveränderlicher Prüfpfad aller Systemaktionen und Sicherheitschecks.',
    actor: 'Akteur',
    severity: 'Schweregrad',
    timestamp: 'Zeitstempel',

    financialRulesTitle: 'Nicht verhandelbare Finanzregeln',
    financialRulesDesc: 'Strikte Durchsetzung des kostenlosen Kontingents ohne versteckte Kosten.',
    mandatoryFreeTier: 'Verpflichtendes Free-Tier-Protokoll',
    tenGoldenRules: 'Die 10 goldenen Finanzregeln',

    save: 'Speichern',
    cancel: 'Abbrechen',
    close: 'Schließen',
    delete: 'Löschen',
    edit: 'Bearbeiten',
    view: 'Anzeigen',
    search: 'Suchen...',
    refresh: 'Aktualisieren',
    loading: 'Verarbeitung...',
  },

  pl: {
    appName: 'JEKTIER AI',
    tagline: 'Międzynarodowa platforma AI Enterprise & Multi-Tenant SaaS',
    ownerBadge: 'Właściciel Super Admin',
    freeTierActive: 'Tryb 100% bezpłatny (Zero opłat)',
    roleSwitcher: 'Podgląd ról RBAC',
    switchRole: 'Zmień rolę',
    activeRole: 'Aktywna rola',
    allCompanies: 'Wszystkie zarejestrowane firmy',
    tenantIsolationEnforced: 'Ścisła izolacja danych najemców aktywna',

    navOverview: 'Przegląd platformy',
    navTenants: 'Firmy i najemcy',
    navCommunication: 'Hub komunikacji',
    navAgents: 'System Zarządzania Kadrą AI',
    navWorkforce: 'System Zarządzania Kadrą AI',
    navTelegram: 'Bot Telegram właściciela',
    navIntegrations: 'Katalog integracji',
    navAudit: 'Dzienniki audytu',
    navFinancialGuard: 'Strażnik Free-Tier',
    navWorkspace: 'Google Workspace',
    navMaps: 'Google Maps Ops',

    internalWorkforceEnv: 'Wewnętrzna Kadra JEKTIER AI',
    tenantWorkforceEnv: 'Kadra Firm Subskrybujących',
    orgHierarchyView: 'Hierarchia i Drzewo Organizacyjne',
    workforceDirectoryView: 'Katalog Specjalistów',
    taskDelegationView: 'Delegowanie Zadań i Dyrektor Generalny',
    hrRecruitmentView: 'Audyty HR i Rekrutacja',
    aiGeneralManager: 'Dyrektor Generalny AI',
    planDirective: 'Zaplanuj Dyrektywę (Gemini 4 Hydrogen)',
    founderDirectivePlaceholder: 'Wpisz strategiczną dyrektywę dla Dyrektora Generalnego...',
    delegationChain: 'Łańcuch Delegacji',
    proposalsCount: 'Oczekujące Wnioski HR',
    approveRecruit: 'Zatwierdź i Aktywuj Agenta',
    rejectProposal: 'Odrzuć Wniosek',
    departmentsCount: 'Aktywne Działy',
    activeTasks: 'Aktywne Zadania',

    totalTenants: 'Łącznie firm',
    activeAIAgents: 'Aktywni agenci AI',
    commChannels: 'Skonfigurowane kanały',
    freeTierUsage: 'Zużycie darmowych tokenów',
    billingProtectionActive: 'Ochrona przed naliczaniem opłat aktywna',
    zeroChargesGuarantee: 'Gwarancja zerowych kosztów. Korzystanie wyłącznie z darmowych limitów.',
    hertzBenchmarkNotice: 'Wzorzec: Międzynarodowe standardy mobilności i floty (odniesienie Hertz).',
    recentExecutions: 'Ostatnie wykonania agentów',
    quickActions: 'Szybkie akcje właściciela',
    newCompany: 'Dodaj firmę',
    newAgent: 'Uruchom agenta',
    newChannel: 'Dodaj kanał',

    companyManagement: 'Zarządzanie firmami i najemcami',
    companyManagementDesc: 'Odizolowane organizacje z niezależnymi pulpitami, użytkownikami i przepływami.',
    provisionCompany: 'Dodaj nową firmę',
    filterIndustry: 'Filtruj branżę',
    tenantDetails: 'Szczegóły firmy',
    tier: 'Plan subskrypcji',
    country: 'Kraj / Region',
    aiQuotaUsed: 'Wykorzystany limit AI',
    statusActive: 'Aktywny',
    statusSuspended: 'Zawieszony przez właściciela',

    universalCommHub: 'Uniwersalny Hub Komunikacyjny',
    universalCommDesc: 'Zarządzaj punktami kontaktu z klientami przez komunikatory, telefon i e-mail.',
    crucialDistinction: 'Ważna uwaga: Link do kontaktu to NIE integracja API',
    crucialDistinctionDesc: 'Link otwiera jedynie aplikację zewnętrzną. Prawdziwe integracje API wymagają oficjalnych kluczy i webhooków.',
    linkConfigured: 'Link skonfigurowany',
    apiConnected: 'Połączono z API',
    authRequired: 'Wymaga autoryzacji',
    connectionError: 'Błąd połączenia',
    notConfigured: 'Nieskonfigurowany',
    testPing: 'Testuj połączenie',
    addChannel: 'Dodaj kanał',

    agentsEngine: 'Silnik agentów AI i automatyzacji',
    agentsEngineDesc: 'Wdrażaj wyspecjalizowanych agentów AI zasilanych modelem Google Gemini 4 Hydrogen.',
    runAgentPrompt: 'Przetestuj działanie agenta',
    inputPromptPlaceholder: 'Wpisz zapytanie klienta lub zdarzenie operacyjne...',
    executeWithGemini: 'Uruchom z Gemini 4 Hydrogen',
    systemPrompt: 'Instrukcje systemowe',
    toolsAuthorized: 'Autoryzowane narzędzia',
    humanEscalation: 'Eskalacja do człowieka',
    executionHistory: 'Historia wykonań',
    latency: 'Opóźnienie',
    tokens: 'Zużyte tokeny',

    telegramOwnerBot: 'Konsola bota Telegram dla właściciela',
    telegramOwnerDesc: 'Prywatny bot kontrolny dla założyciela z weryfikacją ID Telegram.',
    botAllowlist: 'Biała lista ID Telegram właściciela',
    ownerOnlyStrict: 'Dostęp wyłącznie dla autoryzowanych ID założyciela',
    terminalConsole: 'Symulator terminala bota',
    typeCommandPlaceholder: 'Wpisz polecenie (/status, /tenants, /health, /approvals)...',
    sendCommand: 'Wyślij polecenie',
    pendingApprovals: 'Oczekujące zatwierdzenia właściciela',
    approve: 'Zatwierdź i wykonaj',
    reject: 'Odrzuć',

    integrationsTitle: 'Katalog integracji',
    integrationsDesc: 'Bezpieczne konektory po stronie serwera bez ujawniania kluczy w przeglądarce.',
    freeTierOnly: '100% kompatybilny z darmowym limitem',

    auditLogsTitle: 'Dzienniki audytu i bezpieczeństwa',
    auditLogsDesc: 'Niezmienny rejestr operacji systemowych i zdarzeń.',
    actor: 'Użytkownik',
    severity: 'Waga',
    timestamp: 'Czas',

    financialRulesTitle: 'Nienegocjowalne reguły finansowe',
    financialRulesDesc: 'Całkowity brak opłat i bezwzględne korzystanie z planu darmowego.',
    mandatoryFreeTier: 'Obowiązkowy protokół Free-Tier',
    tenGoldenRules: '10 Złotych Zasad Finansowych',

    save: 'Zapisz',
    cancel: 'Anuluj',
    close: 'Zamknij',
    delete: 'Usuń',
    edit: 'Edytuj',
    view: 'Zobacz',
    search: 'Szukaj...',
    refresh: 'Odśwież',
    loading: 'Przetwarzanie...',
  },

  cs: {
    appName: 'JEKTIER AI',
    tagline: 'Mezinárodní podniková platforma AI & Multi-Tenant SaaS',
    ownerBadge: 'Vlastník Super Admin',
    freeTierActive: '100% bezplatný režim (Zero Billing)',
    roleSwitcher: 'Náhled rolí RBAC',
    switchRole: 'Změnit roli',
    activeRole: 'Aktivní role',
    allCompanies: 'Všechny registrované společnosti',
    tenantIsolationEnforced: 'Striktní izolace dat klientů aktivní',

    navOverview: 'Přehled platformy',
    navTenants: 'Společnosti a nájemci',
    navCommunication: 'Komunikační hub',
    navAgents: 'Operační systém AI pracovní síly',
    navWorkforce: 'Operační systém AI pracovní síly',
    navTelegram: 'Telegram bot vlastníka',
    navIntegrations: 'Katalog integrací',
    navAudit: 'Bezpečnostní záznamy',
    navFinancialGuard: 'Free-Tier strážce',
    navWorkspace: 'Google Workspace',
    navMaps: 'Google Maps Ops',

    internalWorkforceEnv: 'Interní AI pracovní síla JEKTIER',
    tenantWorkforceEnv: 'Pracovní síly předplatitelských společností',
    orgHierarchyView: 'Organizační hierarchie a strom',
    workforceDirectoryView: 'Adresář specialistů',
    taskDelegationView: 'Delegování úkolů a generální ředitel',
    hrRecruitmentView: 'HR audity a nábor',
    aiGeneralManager: 'Generální ředitel AI',
    planDirective: 'Naplánovat směrnici (Gemini 4 Hydrogen)',
    founderDirectivePlaceholder: 'Zadejte strategickou směrnici pro generálního ředitele...',
    delegationChain: 'Řetězec delegování',
    proposalsCount: 'Čekající návrhy HR',
    approveRecruit: 'Schválit a aktivovat agenta',
    rejectProposal: 'Odmítnout návrh',
    departmentsCount: 'Aktivní oddělení',
    activeTasks: 'Aktivní úkoly',

    totalTenants: 'Celkem společností',
    activeAIAgents: 'Aktivní AI agenti',
    commChannels: 'Nakonfigurované kanály',
    freeTierUsage: 'Využití bezplatných tokenů',
    billingProtectionActive: 'Ochrana účtování aktivní',
    zeroChargesGuarantee: 'Záruka nulových poplatků. Výhradní využití bezplatných kvót.',
    hertzBenchmarkNotice: 'Benchmark: Mezinárodní standardy mobility a vozového parku (reference Hertz).',
    recentExecutions: 'Nedávná spuštění agentů',
    quickActions: 'Rychlé akce vlastníka',
    newCompany: 'Založit společnost',
    newAgent: 'Nasadit agenta',
    newChannel: 'Přidat kanál',

    companyManagement: 'Správa společností a nájemců',
    companyManagementDesc: 'Izolované organizace s nezávislými panely, uživateli a pracovními postupy.',
    provisionCompany: 'Založit novou společnost',
    filterIndustry: 'Filtrovat odvětví',
    tenantDetails: 'Detaily společnosti',
    tier: 'Úroveň předplatného',
    country: 'Země / Region',
    aiQuotaUsed: 'Využitá AI kvóta',
    statusActive: 'Aktivní',
    statusSuspended: 'Pozastaveno vlastníkem',

    universalCommHub: 'Univerzální komunikační hub',
    universalCommDesc: 'Centrální správa všech kontaktních míst se zákazníky přes zprávy, telefon a e-mail.',
    crucialDistinction: 'Důležité upozornění: Kontaktní odkaz NENÍ API integrace',
    crucialDistinctionDesc: 'Kontaktní odkaz pouze otevírá externí aplikaci. Skutečná API integrace vyžaduje oficiální klíče a webhooky.',
    linkConfigured: 'Odkaz nakonfigurován',
    apiConnected: 'API připojeno',
    authRequired: 'Vyžadováno ověření',
    connectionError: 'Chyba připojení',
    notConfigured: 'Nenakonfigurováno',
    testPing: 'Testovat spojení',
    addChannel: 'Přidat kanál',

    agentsEngine: 'AI agenti a automatizační jádro',
    agentsEngineDesc: 'Nasaďte specializované AI agenty poháněné modelem Google Gemini 4 Hydrogen.',
    runAgentPrompt: 'Otestovat spuštění agenta',
    inputPromptPlaceholder: 'Zadejte dotaz zákazníka nebo provozní událost...',
    executeWithGemini: 'Spustit s Gemini 4 Hydrogen',
    systemPrompt: 'Systémové instrukce',
    toolsAuthorized: 'Autorizované nástroje',
    humanEscalation: 'Pravidla eskalace na člověka',
    executionHistory: 'Historie spuštění',
    latency: 'Odezva',
    tokens: 'Spotřebované tokeny',

    telegramOwnerBot: 'Konzole Telegram bota pro vlastníka',
    telegramOwnerDesc: 'Soukromý řídicí bot pro zakladatele s přísným ověřováním ID.',
    botAllowlist: 'Seznam povolených Telegram ID vlastníka',
    ownerOnlyStrict: 'Přístup pouze pro autorizovaná ID zakladatele',
    terminalConsole: 'Interaktivní simulátor terminálu',
    typeCommandPlaceholder: 'Zadejte příkaz (/status, /tenants, /health, /approvals)...',
    sendCommand: 'Odeslat příkaz',
    pendingApprovals: 'Čekající schválení vlastníka',
    approve: 'Schválit a provést',
    reject: 'Odmítnout',

    integrationsTitle: 'Katalog integrací',
    integrationsDesc: 'Bezpečné konektory na straně serveru bez odhalení klíčů v prohlížeči.',
    freeTierOnly: '100% kompatibilní s bezplatnou verzí',

    auditLogsTitle: 'Bezpečnostní a auditní protokoly',
    auditLogsDesc: 'Neměnný záznam všech operací a kontrol.',
    actor: 'Uživatel',
    severity: 'Závažnost',
    timestamp: 'Časové razítko',

    financialRulesTitle: 'Nevyjednatelná finanční pravidla',
    financialRulesDesc: 'Striktní dodržování bezplatného tarifu bez jakýchkoliv poplatků.',
    mandatoryFreeTier: 'Povinný bezplatný protokol',
    tenGoldenRules: '10 zlatých finančních pravidel',

    save: 'Uložit',
    cancel: 'Zrušit',
    close: 'Zavřít',
    delete: 'Smazat',
    edit: 'Upravit',
    view: 'Zobrazit',
    search: 'Hledat...',
    refresh: 'Obnovit',
    loading: 'Zpracovává se...',
  },
};
