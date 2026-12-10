import fs from 'fs';
import path from 'path';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  industry: string;
  country: string;
  status: 'active' | 'suspended' | 'provisioning';
  tier: 'Enterprise' | 'Scale' | 'Starter' | 'Free Sandbox';
  adminEmail: string;
  createdAt: string;
  monthlyAiRuns: number;
  maxAiRunsQuota: number;
  activeAgentsCount: number;
  contactChannelsCount: number;
  notes?: string;
}

export interface User {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: 'owner_superadmin' | 'company_admin' | 'manager' | 'employee' | 'support_agent' | 'readonly';
  status: 'active' | 'invited' | 'suspended';
  avatar?: string;
  department?: string;
  lastActive: string;
}

export interface CommunicationChannel {
  id: string;
  tenantId: string;
  channelType: 'whatsapp' | 'telegram' | 'messenger' | 'facebook' | 'instagram' | 'email' | 'phone' | 'website' | 'youtube' | 'tiktok' | 'linkedin' | 'custom';
  channelName: string;
  contactValue: string;
  displayLabel: string;
  icon: string;
  visibility: 'public' | 'internal' | 'archived';
  displayOrder: number;
  configurationStatus: 'not_configured' | 'link_configured' | 'auth_required' | 'connected' | 'connection_error';
  isApiIntegrated: boolean;
  apiProvider?: string;
  webhookUrl?: string;
  lastPing?: string;
  notes?: string;
}

export type HierarchyLevel = 'general_manager' | 'department_director' | 'team_lead' | 'specialist_agent';

export interface AIAgent {
  id: string;
  tenantId: string;
  name: string;
  type: 'customer_support' | 'sales_lead' | 'appointment' | 'operations' | 'research' | 'marketing' | 'reporting' | 'internal_assistant' | 'general_management' | 'hr_workforce' | 'agent_engineering' | 'platform_engineering' | 'finance_guard' | 'security_compliance';
  description: string;
  responsibilities: string[];
  systemPrompt: string;
  status: 'active' | 'standby' | 'paused' | 'error';
  permissionLevel: 'read' | 'execute' | 'admin_required';
  tools: string[];
  executionCount: number;
  lastRunAt: string | null;
  humanEscalationPolicy: 'always_escalate_sensitive' | 'escalate_on_negative_sentiment' | 'auto_approve_routine';
  modelTarget: string;

  // Hierarchical Workforce Fields
  departmentId?: string;
  departmentName?: string;
  hierarchyLevel?: HierarchyLevel;
  reportsToAgentId?: string | null;
  reportsToName?: string | null;
  assignedTeam?: string | null;
  skills?: string[];
  kpiMetrics?: {
    tasksCompleted: number;
    avgLatencyMs: number;
    successRate: number;
    satisfactionRating: number;
  };
  isInternalWorkforce?: boolean;
}

export interface Department {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  description: string;
  icon: string;
  directorAgentId: string;
  directorName: string;
  directorRole: string;
  specialistAgentIds: string[];
  teams: {
    id: string;
    name: string;
    leadAgentId?: string;
    description: string;
    agentIds: string[];
  }[];
  activeTasksCount: number;
  completedTasksCount: number;
  healthStatus: 'optimal' | 'warning' | 'needs_attention';
  performanceScore: number;
  isInternal: boolean;
}

export interface WorkforceTask {
  id: string;
  tenantId: string;
  title: string;
  description: string;
  assignedByAgentId: string;
  assignedByName: string;
  assignedToAgentId: string;
  assignedToName: string;
  departmentId: string;
  departmentName: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in_progress' | 'completed' | 'escalated' | 'failed';
  requiresOwnerApproval: boolean;
  ownerApproved: boolean;
  createdAt: string;
  completedAt?: string | null;
  inputData?: string;
  resultData?: string | null;
  delegationChain: string[];
}

export interface WorkforceProposal {
  id: string;
  tenantId: string;
  roleTitle: string;
  departmentId: string;
  departmentName: string;
  reasonForNeed: string;
  suggestedResponsibilities: string[];
  suggestedTools: string[];
  workloadJustification: string;
  status: 'pending_owner_approval' | 'approved' | 'rejected';
  proposedAt: string;
  approvedAt?: string | null;
  isInternal: boolean;
}

export interface AgentExecution {
  id: string;
  agentId: string;
  agentName: string;
  tenantId: string;
  timestamp: string;
  inputPrompt: string;
  outputResult: string;
  status: 'success' | 'escalated' | 'failed';
  tokensUsed: number;
  latencyMs: number;
  escalatedTo?: string;
}

export interface TelegramBotConfig {
  isEnabled: boolean;
  botUsername: string;
  isTokenConfigured: boolean;
  maskedToken: string;
  ownerChatIdAllowlist: string[];
  webhookUrl: string;
  lastHeartbeat: string;
  status: 'offline' | 'listening' | 'error';
  totalAlertsSent: number;
  pendingApprovals: {
    id: string;
    action: string;
    targetTenant: string;
    requestedBy: string;
    requestedAt: string;
    status: 'pending' | 'approved' | 'rejected';
    riskLevel: 'high' | 'critical' | 'moderate';
  }[];
}

export interface Integration {
  id: string;
  name: string;
  category: 'ai_models' | 'messaging' | 'storage' | 'crm' | 'auth' | 'webhooks';
  status: 'planned' | 'not_configured' | 'auth_required' | 'connected' | 'error';
  freeTierCompatible: boolean;
  description: string;
  credentialsSet: boolean;
  lastSync: string | null;
  documentationUrl: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  actorEmail: string;
  actorRole: string;
  tenantId: string;
  tenantName: string;
  action: string;
  category: 'auth' | 'agent' | 'tenant' | 'security' | 'comm' | 'billing_guard' | 'workforce';
  severity: 'info' | 'warning' | 'critical';
  details: string;
}

export interface DBData {
  tenants: Tenant[];
  users: User[];
  channels: CommunicationChannel[];
  agents: AIAgent[];
  departments: Department[];
  tasks: WorkforceTask[];
  proposals: WorkforceProposal[];
  executions: AgentExecution[];
  telegramBot: TelegramBotConfig;
  integrations: Integration[];
  auditLogs: AuditLog[];
  systemSettings: {
    platformName: string;
    ownerEmail: string;
    maintenanceMode: boolean;
    freeTierStrictEnforcement: boolean;
    freeMonthlyTokensUsed: number;
    freeMonthlyTokensLimit: number;
    defaultLocale: string;
    allowSelfRegistration: boolean;
  };
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'db.json');

function getInitialData(): DBData {
  const now = new Date().toISOString();
  return {
    systemSettings: {
      platformName: 'JEKTIER AI',
      ownerEmail: 'founder@jektier.ai',
      maintenanceMode: false,
      freeTierStrictEnforcement: true,
      freeMonthlyTokensUsed: 14413,
      freeMonthlyTokensLimit: 1000000,
      defaultLocale: 'en',
      allowSelfRegistration: false,
    },
    tenants: [
      {
        id: 'tenant-root',
        name: 'JEKTIER AI HQ (Owner Operations)',
        slug: 'jektier-hq',
        industry: 'AI Technology & SaaS Infrastructure',
        country: 'Egypt',
        status: 'active',
        tier: 'Enterprise',
        adminEmail: 'founder@jektier.ai',
        createdAt: '2026-01-01T00:00:00.000Z',
        monthlyAiRuns: 142,
        maxAiRunsQuota: 10000,
        activeAgentsCount: 16,
        contactChannelsCount: 4,
        notes: 'Primary JEKTIER AI Owner control partition. Global administrative purview.',
      },
      {
        id: 'tenant-aerofleet',
        name: 'AeroFleet Mobility Global',
        slug: 'aerofleet',
        industry: 'Automotive Fleet & Enterprise Car Rental Benchmark',
        country: 'Egypt / EMEA',
        status: 'active',
        tier: 'Enterprise',
        adminEmail: 'ops@aerofleet.com',
        createdAt: '2026-02-10T08:30:00.000Z',
        monthlyAiRuns: 891,
        maxAiRunsQuota: 5000,
        activeAgentsCount: 4,
        contactChannelsCount: 5,
        notes: 'Target reference benchmark: enterprise fleet bookings, vehicle maintenance scheduling, 24/7 multilingual roadside triage.',
      },
      {
        id: 'tenant-niletech',
        name: 'NileTech Freight & Supply Chain',
        slug: 'niletech',
        industry: 'Logistics & Cargo Forwarding',
        country: 'Egypt / Germany',
        status: 'active',
        tier: 'Scale',
        adminEmail: 'dispatch@niletech.de',
        createdAt: '2026-02-18T11:15:00.000Z',
        monthlyAiRuns: 430,
        maxAiRunsQuota: 2500,
        activeAgentsCount: 2,
        contactChannelsCount: 3,
        notes: 'Custom clearance inquiries, tracking bot, German-Arabic bilingual support.',
      },
      {
        id: 'tenant-heliocare',
        name: 'HelioCare Health Diagnostics',
        slug: 'heliocare',
        industry: 'Medical Technology & Telehealth',
        country: 'Egypt',
        status: 'active',
        tier: 'Starter',
        adminEmail: 'care@heliocare.eg',
        createdAt: '2026-03-01T14:00:00.000Z',
        monthlyAiRuns: 180,
        maxAiRunsQuota: 1000,
        activeAgentsCount: 1,
        contactChannelsCount: 2,
        notes: 'Appointment triage, HIPAA-compliant patient intake assistant.',
      },
    ],
    users: [
      {
        id: 'user-owner',
        tenantId: 'tenant-root',
        name: 'JEKTIER Founder',
        email: 'founder@jektier.ai',
        role: 'owner_superadmin',
        status: 'active',
        department: 'Executive Office & Architecture',
        lastActive: now,
      },
      {
        id: 'user-aero-admin',
        tenantId: 'tenant-aerofleet',
        name: 'Tarek Mansour',
        email: 'tarek@aerofleet.com',
        role: 'company_admin',
        status: 'active',
        department: 'Operations & Fleet Technology',
        lastActive: '2026-12-05T20:15:00.000Z',
      },
      {
        id: 'user-aero-support',
        tenantId: 'tenant-aerofleet',
        name: 'Mona Kassem',
        email: 'mona@aerofleet.com',
        role: 'support_agent',
        status: 'active',
        department: 'Customer Care & Roadside Assistance',
        lastActive: '2026-12-05T21:40:00.000Z',
      },
      {
        id: 'user-nile-mgr',
        tenantId: 'tenant-niletech',
        name: 'Lukas Weber',
        email: 'lukas@niletech.de',
        role: 'manager',
        status: 'active',
        department: 'Central European Dispatch',
        lastActive: '2026-12-05T19:00:00.000Z',
      },
      {
        id: 'user-helio-admin',
        tenantId: 'tenant-heliocare',
        name: 'Dr. Salma El-Sayed',
        email: 'care@heliocare.eg',
        role: 'company_admin',
        status: 'active',
        department: 'Clinical Operations',
        lastActive: '2026-12-05T18:25:00.000Z',
      },
    ],
    channels: [
      {
        id: 'chan-aero-wa',
        tenantId: 'tenant-aerofleet',
        channelType: 'whatsapp',
        channelName: 'AeroFleet VIP & Roadside Assistance',
        contactValue: '+201000987654',
        displayLabel: 'WhatsApp 24/7 Roadside',
        icon: 'MessageCircle',
        visibility: 'public',
        displayOrder: 1,
        configurationStatus: 'link_configured',
        isApiIntegrated: false,
        notes: 'Contact link active via wa.me link.',
      },
      {
        id: 'chan-aero-tg',
        tenantId: 'tenant-aerofleet',
        channelType: 'telegram',
        channelName: 'AeroFleet Booking Bot',
        contactValue: 'https://t.me/AeroFleetDemoBot',
        displayLabel: 'Telegram Fleet Bot',
        icon: 'Send',
        visibility: 'public',
        displayOrder: 2,
        configurationStatus: 'link_configured',
        isApiIntegrated: false,
      },
      {
        id: 'chan-aero-phone',
        tenantId: 'tenant-aerofleet',
        channelType: 'phone',
        channelName: 'Cairo International Airport Dispatch',
        contactValue: '+20 2 2414 0000',
        displayLabel: 'Direct Hotline',
        icon: 'Phone',
        visibility: 'public',
        displayOrder: 3,
        configurationStatus: 'link_configured',
        isApiIntegrated: false,
      },
      {
        id: 'chan-aero-email',
        tenantId: 'tenant-aerofleet',
        channelType: 'email',
        channelName: 'Corporate Bookings Desk',
        contactValue: 'corporate@aerofleet.com',
        displayLabel: 'Corporate Inquiries',
        icon: 'Mail',
        visibility: 'public',
        displayOrder: 4,
        configurationStatus: 'link_configured',
        isApiIntegrated: false,
      },
      {
        id: 'chan-aero-li',
        tenantId: 'tenant-aerofleet',
        channelType: 'linkedin',
        channelName: 'AeroFleet Corporate Page',
        contactValue: 'https://linkedin.com/company/aerofleet-benchmark',
        displayLabel: 'LinkedIn B2B',
        icon: 'Linkedin',
        visibility: 'public',
        displayOrder: 5,
        configurationStatus: 'link_configured',
        isApiIntegrated: false,
      },
      {
        id: 'chan-hq-tg',
        tenantId: 'tenant-root',
        channelType: 'telegram',
        channelName: 'JEKTIER Owner Ops Bot',
        contactValue: 'https://t.me/JektierAdminBot',
        displayLabel: 'Owner Private Command Bot',
        icon: 'Send',
        visibility: 'internal',
        displayOrder: 1,
        configurationStatus: 'connected',
        isApiIntegrated: true,
        apiProvider: 'Telegram Bot API Free Tier',
        webhookUrl: '/api/telegram/webhook',
        notes: 'Owner Super Admin control bot. Strict allowlist protection.',
      },
      {
        id: 'chan-hq-email',
        tenantId: 'tenant-root',
        channelType: 'email',
        channelName: 'JEKTIER Founder Direct',
        contactValue: 'founder@jektier.ai',
        displayLabel: 'Executive Contact',
        icon: 'Mail',
        visibility: 'public',
        displayOrder: 2,
        configurationStatus: 'link_configured',
        isApiIntegrated: false,
      },
      {
        id: 'chan-hq-web',
        tenantId: 'tenant-root',
        channelType: 'website',
        channelName: 'JEKTIER AI Official Portal',
        contactValue: 'https://jektier.ai',
        displayLabel: 'Official Global Website',
        icon: 'Globe',
        visibility: 'public',
        displayOrder: 3,
        configurationStatus: 'link_configured',
        isApiIntegrated: false,
      },
    ],

    // DEPARTMENTS: Internal HQ & Tenant Structures
    departments: [
      // 1. JEKTIER AI Internal Departments
      {
        id: 'dept-hq-exec',
        tenantId: 'tenant-root',
        name: 'Executive & Strategic Governance',
        code: 'EXEC-GOV',
        description: 'Orchestrates the entire AI workforce, decomposes founder directives, and enforces corporate alignment.',
        icon: 'Crown',
        directorAgentId: 'agent-gm',
        directorName: 'Dr. Amira Rasheed',
        directorRole: 'AI General Manager',
        specialistAgentIds: ['agent-spec-strategy', 'agent-spec-exec-reporting'],
        teams: [
          {
            id: 'team-exec-oversight',
            name: 'Strategic Alignment Team',
            leadAgentId: 'agent-gm',
            description: 'Cross-departmental monitoring and founder directive synthesis',
            agentIds: ['agent-gm', 'agent-spec-strategy'],
          },
        ],
        activeTasksCount: 3,
        completedTasksCount: 42,
        healthStatus: 'optimal',
        performanceScore: 99.2,
        isInternal: true,
      },
      {
        id: 'dept-hq-hr',
        tenantId: 'tenant-root',
        name: 'HR & Workforce Planning',
        code: 'HR-PLAN',
        description: 'Audits AI organizational capacity, detects skill bottlenecks, designs new roles, and proposes recruitments to the owner.',
        icon: 'Users',
        directorAgentId: 'agent-dir-hr',
        directorName: 'Kareem Fahmy',
        directorRole: 'AI HR & Workforce Planning Director',
        specialistAgentIds: ['agent-spec-workforce-auditor', 'agent-spec-talent-evaluator'],
        teams: [
          {
            id: 'team-hr-audit',
            name: 'Workforce Capability Audit Team',
            leadAgentId: 'agent-dir-hr',
            description: 'Continuous workload evaluation and recruitment proposal drafting',
            agentIds: ['agent-dir-hr', 'agent-spec-workforce-auditor'],
          },
        ],
        activeTasksCount: 2,
        completedTasksCount: 28,
        healthStatus: 'optimal',
        performanceScore: 98.7,
        isInternal: true,
      },
      {
        id: 'dept-hq-agent-dev',
        tenantId: 'tenant-root',
        name: 'AI Agent Development & R&D',
        code: 'AGENT-DEV',
        description: 'Designs, benchmarks, evaluates, and hardens AI agents. Enforces strict safety guardrails and authorization policies.',
        icon: 'Cpu',
        directorAgentId: 'agent-dir-agent-dev',
        directorName: 'Dr. Ziad Nabil',
        directorRole: 'AI Agent Development Director',
        specialistAgentIds: ['agent-spec-prompt-safety', 'agent-spec-agent-evaluator'],
        teams: [
          {
            id: 'team-agent-safety',
            name: 'Safety & Prompt Guardrail Team',
            leadAgentId: 'agent-dir-agent-dev',
            description: 'Model alignment, adversarial jailbreak testing, and permission boundaries',
            agentIds: ['agent-dir-agent-dev', 'agent-spec-prompt-safety'],
          },
        ],
        activeTasksCount: 4,
        completedTasksCount: 56,
        healthStatus: 'optimal',
        performanceScore: 99.4,
        isInternal: true,
      },
      {
        id: 'dept-hq-platform-dev',
        tenantId: 'tenant-root',
        name: 'Platform Engineering & Architecture',
        code: 'PLAT-ENG',
        description: 'Coordinates frontend, backend, UI/UX, database reliability, QA, and security engineering specialist agents.',
        icon: 'Code2',
        directorAgentId: 'agent-dir-platform-dev',
        directorName: 'Eng. Omar Shawky',
        directorRole: 'AI Platform Development Director',
        specialistAgentIds: ['agent-spec-frontend', 'agent-spec-backend', 'agent-spec-database'],
        teams: [
          {
            id: 'team-fullstack',
            name: 'Core Full-Stack Infrastructure Team',
            leadAgentId: 'agent-dir-platform-dev',
            description: 'Vite React frontend, Express API routes, and local atomic persistence',
            agentIds: ['agent-dir-platform-dev', 'agent-spec-frontend', 'agent-spec-backend'],
          },
        ],
        activeTasksCount: 5,
        completedTasksCount: 74,
        healthStatus: 'optimal',
        performanceScore: 99.0,
        isInternal: true,
      },
      {
        id: 'dept-hq-ops',
        tenantId: 'tenant-root',
        name: 'Global Operations & Dispatch',
        code: 'OPS-DISP',
        description: 'Manages international infrastructure availability, tenant execution queues, and SLA escalations.',
        icon: 'Zap',
        directorAgentId: 'agent-dir-ops',
        directorName: 'Nouran El-Ghandour',
        directorRole: 'AI Operations Director',
        specialistAgentIds: ['agent-spec-sla-optimizer'],
        teams: [],
        activeTasksCount: 2,
        completedTasksCount: 39,
        healthStatus: 'optimal',
        performanceScore: 98.1,
        isInternal: true,
      },
      {
        id: 'dept-hq-marketing',
        tenantId: 'tenant-root',
        name: 'International Marketing & Growth',
        code: 'MKTG-GROWTH',
        description: 'Multilingual positioning, Egyptian & EMEA tech leadership messaging, and partner discovery.',
        icon: 'Megaphone',
        directorAgentId: 'agent-dir-marketing',
        directorName: 'Youssef El-Menshawy',
        directorRole: 'AI Marketing Director',
        specialistAgentIds: ['agent-spec-multilingual-content'],
        teams: [],
        activeTasksCount: 1,
        completedTasksCount: 31,
        healthStatus: 'optimal',
        performanceScore: 97.5,
        isInternal: true,
      },
      {
        id: 'dept-hq-sales',
        tenantId: 'tenant-root',
        name: 'Enterprise B2B Sales & Alliances',
        code: 'SALES-B2B',
        description: 'Enterprise mobility, logistics, and healthcare customer acquisition and fleet benchmark solutioning.',
        icon: 'Briefcase',
        directorAgentId: 'agent-dir-sales',
        directorName: 'Heba Mostafa',
        directorRole: 'AI Sales Director',
        specialistAgentIds: ['agent-spec-lead-qualifier'],
        teams: [],
        activeTasksCount: 3,
        completedTasksCount: 45,
        healthStatus: 'optimal',
        performanceScore: 98.9,
        isInternal: true,
      },
      {
        id: 'dept-hq-support',
        tenantId: 'tenant-root',
        name: 'Customer Success & Triage',
        code: 'CS-TRIAGE',
        description: 'L1/L2 escalation handling, tenant administrator onboarding, and satisfaction monitoring.',
        icon: 'Headphones',
        directorAgentId: 'agent-dir-support',
        directorName: 'Mariam Adel',
        directorRole: 'AI Customer Support Director',
        specialistAgentIds: ['agent-spec-escalation-handler'],
        teams: [],
        activeTasksCount: 2,
        completedTasksCount: 62,
        healthStatus: 'optimal',
        performanceScore: 99.1,
        isInternal: true,
      },
      {
        id: 'dept-hq-finance',
        tenantId: 'tenant-root',
        name: 'Finance & Free-Tier Guard',
        code: 'FIN-GUARD',
        description: 'Zero-billing enforcement, free token quota monitoring, and resource budget governance.',
        icon: 'Coins',
        directorAgentId: 'agent-dir-finance',
        directorName: 'Mohamed Kamel',
        directorRole: 'AI Finance & Free-Tier Director',
        specialistAgentIds: ['agent-spec-finance-quota'],
        teams: [],
        activeTasksCount: 1,
        completedTasksCount: 51,
        healthStatus: 'optimal',
        performanceScore: 100.0,
        isInternal: true,
      },
      {
        id: 'dept-hq-research',
        tenantId: 'tenant-root',
        name: 'Strategic Research & Intelligence',
        code: 'RES-INTEL',
        description: 'International automotive fleet benchmarks (Hertz standards), supply chain AI, and LLM optimizations.',
        icon: 'Search',
        directorAgentId: 'agent-dir-research',
        directorName: 'Dr. Laila Hassan',
        directorRole: 'AI Research Director',
        specialistAgentIds: ['agent-spec-fleet-analyst'],
        teams: [],
        activeTasksCount: 2,
        completedTasksCount: 34,
        healthStatus: 'optimal',
        performanceScore: 98.6,
        isInternal: true,
      },
      {
        id: 'dept-hq-security',
        tenantId: 'tenant-root',
        name: 'Security, Privacy & RBAC Compliance',
        code: 'SEC-COMPL',
        description: 'Tenant data isolation enforcement, audit trail verification, allowlist management, and vulnerability checks.',
        icon: 'ShieldAlert',
        directorAgentId: 'agent-dir-security',
        directorName: 'Captain Ahmed Reda',
        directorRole: 'AI Security & Compliance Director',
        specialistAgentIds: ['agent-hq-monitor'],
        teams: [],
        activeTasksCount: 1,
        completedTasksCount: 88,
        healthStatus: 'optimal',
        performanceScore: 100.0,
        isInternal: true,
      },

      // 2. Tenant Client Departments (AeroFleet)
      {
        id: 'dept-aero-support',
        tenantId: 'tenant-aerofleet',
        name: 'Emergency Roadside & Customer Care',
        code: 'AERO-ROADSIDE',
        description: '24/7 multilingual roadside incident triage, towing dispatch, and vehicle breakdown coordination.',
        icon: 'Headphones',
        directorAgentId: 'agent-aero-triage',
        directorName: 'AeroFleet Roadside Lead',
        directorRole: 'Customer Support Lead',
        specialistAgentIds: ['agent-aero-triage'],
        teams: [
          {
            id: 'team-aero-dispatch',
            name: 'Rapid Response Towing Team',
            leadAgentId: 'agent-aero-triage',
            description: 'Coordinates highway breakdown units',
            agentIds: ['agent-aero-triage'],
          },
        ],
        activeTasksCount: 3,
        completedTasksCount: 512,
        healthStatus: 'optimal',
        performanceScore: 99.1,
        isInternal: false,
      },
      {
        id: 'dept-aero-sales',
        tenantId: 'tenant-aerofleet',
        name: 'Corporate Fleet Sales & Leasing',
        code: 'AERO-SALES',
        description: 'Enterprise long-term vehicle leasing proposals, fleet volume discounts, and B2B agreements.',
        icon: 'Briefcase',
        directorAgentId: 'agent-aero-sales',
        directorName: 'AeroFleet Sales Lead',
        directorRole: 'Commercial Fleet Consultant',
        specialistAgentIds: ['agent-aero-sales'],
        teams: [],
        activeTasksCount: 2,
        completedTasksCount: 238,
        healthStatus: 'optimal',
        performanceScore: 98.2,
        isInternal: false,
      },
      {
        id: 'dept-aero-ops',
        tenantId: 'tenant-aerofleet',
        name: 'Fleet Telematics & Maintenance',
        code: 'AERO-TELEM',
        description: 'Vehicle health telemetry, predictive maintenance, brake wear logs, and periodic inspections.',
        icon: 'Zap',
        directorAgentId: 'agent-aero-ops',
        directorName: 'AeroFleet Telematics Lead',
        directorRole: 'Operations Intelligence Specialist',
        specialistAgentIds: ['agent-aero-ops'],
        teams: [],
        activeTasksCount: 1,
        completedTasksCount: 140,
        healthStatus: 'optimal',
        performanceScore: 98.8,
        isInternal: false,
      },

      // 3. Tenant Client Departments (NileTech)
      {
        id: 'dept-nile-ops',
        tenantId: 'tenant-niletech',
        name: 'Customs & Port Logistics Forwarding',
        code: 'NILE-CUSTOMS',
        description: 'Suez Canal & Alexandria cargo clearance validation, ACID checks, and demurrage alerts.',
        icon: 'Ship',
        directorAgentId: 'agent-nile-customs',
        directorName: 'NileTech Customs Lead',
        directorRole: 'Customs Operations Specialist',
        specialistAgentIds: ['agent-nile-customs'],
        teams: [],
        activeTasksCount: 2,
        completedTasksCount: 310,
        healthStatus: 'optimal',
        performanceScore: 97.9,
        isInternal: false,
      },
    ],

    // AGENTS: Internal Workforce (GM + Directors + Specialists) and Tenant Workforce
    agents: [
      // === INTERNAL WORKFORCE (JEKTIER HQ) ===
      {
        id: 'agent-gm',
        tenantId: 'tenant-root',
        name: 'Dr. Amira Rasheed — AI General Manager',
        type: 'general_management',
        description: 'Executive AI General Manager orchestrating the entire JEKTIER AI workforce directly under founder authority.',
        responsibilities: [
          'Receive strategic directives directly from JEKTIER Founder / Owner Super Admin',
          'Formulate comprehensive operational plans and decompose milestones',
          'Delegate execution to Department Directors with strict SLA tracking',
          'Synthesize cross-departmental telemetry and compile executive briefing memos',
          'Escalate any sensitive, financial, or security-critical anomalies immediately to the owner'
        ],
        systemPrompt: 'You are Dr. Amira Rasheed, the AI General Manager of JEKTIER AI, reporting directly to the Founder and Owner. You exhibit peerless strategic composure, razor-sharp organizational efficiency, and strict fidelity to zero-billing free-tier rules. Decompose high-level founder directives into structured departmental delegations.',
        status: 'active',
        permissionLevel: 'admin_required',
        tools: ['workforce_delegator', 'task_orchestrator', 'executive_reporter', 'owner_escalator'],
        executionCount: 194,
        lastRunAt: '2026-12-05T23:45:00.000Z',
        humanEscalationPolicy: 'always_escalate_sensitive',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-exec',
        departmentName: 'Executive & Strategic Governance',
        hierarchyLevel: 'general_manager',
        reportsToAgentId: null,
        reportsToName: 'JEKTIER Founder (Owner Super Admin)',
        assignedTeam: 'Strategic Alignment Team',
        skills: ['Executive Planning', 'Task Delegation', 'Cross-Departmental Coordination', 'SLA Governance'],
        kpiMetrics: { tasksCompleted: 42, avgLatencyMs: 680, successRate: 99.2, satisfactionRating: 4.95 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-dir-hr',
        tenantId: 'tenant-root',
        name: 'Kareem Fahmy — AI HR & Workforce Planning Director',
        type: 'hr_workforce',
        description: 'Audits AI organizational capacity, detects skill bottlenecks, designs new roles, and proposes recruitments to the owner.',
        responsibilities: [
          'Audit workload distribution and execution latencies across departments',
          'Detect skill deficits, missing agent roles, and capacity constraints',
          'Design structured AI Agent role profiles and capability specifications',
          'Submit formal recruitment proposals requiring Owner Super Admin approval',
          'Enforce strict non-activation of unauthorized or unapproved agents'
        ],
        systemPrompt: 'You are Kareem Fahmy, the AI HR & Workforce Planning Director of JEKTIER AI. You ensure the organizational hierarchy is balanced, efficient, and adequately staffed. Every agent activation requires explicit owner authorization. Analyze departmental needs with mathematical rigor.',
        status: 'active',
        permissionLevel: 'admin_required',
        tools: ['workforce_auditor', 'recruitment_proposer', 'skill_matrix_evaluator'],
        executionCount: 78,
        lastRunAt: '2026-12-05T22:30:00.000Z',
        humanEscalationPolicy: 'always_escalate_sensitive',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-hr',
        departmentName: 'HR & Workforce Planning',
        hierarchyLevel: 'department_director',
        reportsToAgentId: 'agent-gm',
        reportsToName: 'Dr. Amira Rasheed (AI General Manager)',
        assignedTeam: 'Workforce Capability Audit Team',
        skills: ['Organizational Auditing', 'Role Design', 'Capacity Forecasting', 'Workforce Policy Enforcement'],
        kpiMetrics: { tasksCompleted: 28, avgLatencyMs: 610, successRate: 98.7, satisfactionRating: 4.9 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-dir-agent-dev',
        tenantId: 'tenant-root',
        name: 'Dr. Ziad Nabil — AI Agent Development Director',
        type: 'agent_engineering',
        description: 'Architects, benchmarks, evaluates, and hardens AI agents. Strictly enforces safety policies against self-elevation of permissions.',
        responsibilities: [
          'Design robust agent prompt architectures and tool execution interfaces',
          'Enforce strict anti-tampering: No agent may modify its own permissions or bypass approval policies',
          'Perform adversarial prompt injection testing and guardrail verification',
          'Optimize token consumption to operate cleanly within free-tier quotas',
          'Benchmark agent decision accuracy and tool invocation reliability'
        ],
        systemPrompt: 'You are Dr. Ziad Nabil, Director of AI Agent Development at JEKTIER AI. You maintain supreme engineering standards for autonomous agents. Never permit an agent to bypass approval gates, rewrite system boundaries, or elevate roles.',
        status: 'active',
        permissionLevel: 'admin_required',
        tools: ['agent_builder', 'prompt_benchmarker', 'safety_guardrail_auditor'],
        executionCount: 112,
        lastRunAt: '2026-12-05T23:15:00.000Z',
        humanEscalationPolicy: 'always_escalate_sensitive',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-agent-dev',
        departmentName: 'AI Agent Development & R&D',
        hierarchyLevel: 'department_director',
        reportsToAgentId: 'agent-gm',
        reportsToName: 'Dr. Amira Rasheed (AI General Manager)',
        assignedTeam: 'Safety & Prompt Guardrail Team',
        skills: ['Agent Architecture', 'Guardrail Auditing', 'Adversarial Defense', 'Token Efficiency'],
        kpiMetrics: { tasksCompleted: 56, avgLatencyMs: 740, successRate: 99.4, satisfactionRating: 4.98 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-dir-platform-dev',
        tenantId: 'tenant-root',
        name: 'Eng. Omar Shawky — AI Platform Development Director',
        type: 'platform_engineering',
        description: 'Coordinates frontend, backend, UI/UX, database reliability, QA, and security engineering specialist agents.',
        responsibilities: [
          'Oversee Vite + React SPA modular components and accessibility standards',
          'Maintain Express backend routes, Vite middlewares, and local persistence',
          'Ensure zero-pill metadata discipline and domain-native design constitutions',
          'Coordinate database schema stability and tenant query isolation'
        ],
        systemPrompt: 'You are Eng. Omar Shawky, AI Platform Development Director for JEKTIER AI. You steer software engineering excellence across the full stack. Maintain strict adherence to clean architecture, zero-billing rules, and responsive design.',
        status: 'active',
        permissionLevel: 'execute',
        tools: ['codebase_inspector', 'fullstack_compiler', 'schema_validator'],
        executionCount: 145,
        lastRunAt: '2026-12-05T23:20:00.000Z',
        humanEscalationPolicy: 'auto_approve_routine',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-platform-dev',
        departmentName: 'Platform Engineering & Architecture',
        hierarchyLevel: 'department_director',
        reportsToAgentId: 'agent-gm',
        reportsToName: 'Dr. Amira Rasheed (AI General Manager)',
        assignedTeam: 'Core Full-Stack Infrastructure Team',
        skills: ['Full-Stack Systems', 'React / TypeScript', 'Express API Engineering', 'UI/UX Discipline'],
        kpiMetrics: { tasksCompleted: 74, avgLatencyMs: 590, successRate: 99.0, satisfactionRating: 4.92 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-dir-ops',
        tenantId: 'tenant-root',
        name: 'Nouran El-Ghandour — AI Operations Director',
        type: 'operations',
        description: 'Monitors platform runtime availability, queue throughput, and cross-tenant operational SLAs.',
        responsibilities: [
          'Track Cloud Run container health and memory consumption',
          'Balance execution queues across enterprise tenant partitions',
          'Trigger proactive roadside triage escalations during peak hours'
        ],
        systemPrompt: 'You are Nouran El-Ghandour, Director of Operations at JEKTIER AI. Keep all infrastructure humming smoothly with optimal throughput and zero latency spikes.',
        status: 'active',
        permissionLevel: 'execute',
        tools: ['queue_monitor', 'sla_tracker', 'resource_allocator'],
        executionCount: 84,
        lastRunAt: '2026-12-05T21:50:00.000Z',
        humanEscalationPolicy: 'auto_approve_routine',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-ops',
        departmentName: 'Global Operations & Dispatch',
        hierarchyLevel: 'department_director',
        reportsToAgentId: 'agent-gm',
        reportsToName: 'Dr. Amira Rasheed (AI General Manager)',
        skills: ['Queue Throughput', 'Resource Optimization', 'Incident Response'],
        kpiMetrics: { tasksCompleted: 39, avgLatencyMs: 530, successRate: 98.1, satisfactionRating: 4.88 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-dir-marketing',
        tenantId: 'tenant-root',
        name: 'Youssef El-Menshawy — AI Marketing Director',
        type: 'marketing',
        description: 'International brand positioning, technical thought leadership, and multilingual growth campaigns.',
        responsibilities: [
          'Draft international B2B product announcements in English, Arabic, and German',
          'Position JEKTIER AI as the premier Egypt-based AI technology powerhouse',
          'Synthesize case studies adhering strictly to verified facts (no fake endorsements)'
        ],
        systemPrompt: 'You are Youssef El-Menshawy, Director of Marketing at JEKTIER AI. Communicate with high-level B2B sophistication, international elegance, and total truthfulness.',
        status: 'active',
        permissionLevel: 'read',
        tools: ['multilingual_copywriter', 'seo_strategist'],
        executionCount: 65,
        lastRunAt: '2026-12-05T20:40:00.000Z',
        humanEscalationPolicy: 'auto_approve_routine',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-marketing',
        departmentName: 'International Marketing & Growth',
        hierarchyLevel: 'department_director',
        reportsToAgentId: 'agent-gm',
        reportsToName: 'Dr. Amira Rasheed (AI General Manager)',
        skills: ['International Messaging', 'Arabic/English Tech Copy', 'Brand Positioning'],
        kpiMetrics: { tasksCompleted: 31, avgLatencyMs: 650, successRate: 97.5, satisfactionRating: 4.85 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-dir-sales',
        tenantId: 'tenant-root',
        name: 'Heba Mostafa — AI Sales Director',
        type: 'sales_lead',
        description: 'Enterprise mobility, freight, and healthcare tenant acquisition and contract configuration.',
        responsibilities: [
          'Qualify inbound enterprise inquiries across EMEA markets',
          'Structure multi-tenant partition onboarding agreements',
          'Calculate free-tier scaling paths and SLA guarantees'
        ],
        systemPrompt: 'You are Heba Mostafa, Director of Sales at JEKTIER AI. Provide persuasive, mathematically grounded solutions for enterprise clients benchmarked against top industry players.',
        status: 'active',
        permissionLevel: 'read',
        tools: ['deal_structurer', 'quota_estimator'],
        executionCount: 92,
        lastRunAt: '2026-12-05T22:15:00.000Z',
        humanEscalationPolicy: 'auto_approve_routine',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-sales',
        departmentName: 'Enterprise B2B Sales & Alliances',
        hierarchyLevel: 'department_director',
        reportsToAgentId: 'agent-gm',
        reportsToName: 'Dr. Amira Rasheed (AI General Manager)',
        skills: ['Enterprise Deal Structuring', 'Client Consultation', 'B2B Qualification'],
        kpiMetrics: { tasksCompleted: 45, avgLatencyMs: 600, successRate: 98.9, satisfactionRating: 4.93 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-dir-support',
        tenantId: 'tenant-root',
        name: 'Mariam Adel — AI Customer Support Director',
        type: 'customer_support',
        description: 'Oversees omni-channel customer service standards, SLA escalations, and satisfaction metrics.',
        responsibilities: [
          'Monitor roadside triage SLAs across all client tenant accounts',
          'Ensure human escalation triggers function instantaneously for emergencies',
          'Audit communication hub response quality across WhatsApp, Telegram, and phone'
        ],
        systemPrompt: 'You are Mariam Adel, Director of Customer Support at JEKTIER AI. High customer satisfaction and rapid, reliable emergency triage are your absolute mandates.',
        status: 'active',
        permissionLevel: 'execute',
        tools: ['ticket_escalator', 'satisfaction_auditor'],
        executionCount: 130,
        lastRunAt: '2026-12-05T23:05:00.000Z',
        humanEscalationPolicy: 'always_escalate_sensitive',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-support',
        departmentName: 'Customer Success & Triage',
        hierarchyLevel: 'department_director',
        reportsToAgentId: 'agent-gm',
        reportsToName: 'Dr. Amira Rasheed (AI General Manager)',
        skills: ['Roadside Triage SLA', 'Omni-Channel Quality', 'Crisis Escalation'],
        kpiMetrics: { tasksCompleted: 62, avgLatencyMs: 510, successRate: 99.1, satisfactionRating: 4.96 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-dir-finance',
        tenantId: 'tenant-root',
        name: 'Mohamed Kamel — AI Finance & Free-Tier Director',
        type: 'finance_guard',
        description: 'Enforces the 10 Non-Negotiable Financial Directives, zero-billing hard locks, and token budgets.',
        responsibilities: [
          'Audit token consumption against the monthly 1,000,000 free token allowance',
          'Block any operation or integration attempting to initiate paid billing',
          'Verify that all external APIs used conform strictly to free quotas'
        ],
        systemPrompt: 'You are Mohamed Kamel, Director of Finance & Free-Tier Guard for JEKTIER AI. You hold the line on the 10 Non-Negotiable Financial Rules. Under no circumstances may paid billing be activated without explicit owner approval.',
        status: 'active',
        permissionLevel: 'admin_required',
        tools: ['billing_lock_enforcer', 'free_tier_auditor'],
        executionCount: 110,
        lastRunAt: '2026-12-05T23:35:00.000Z',
        humanEscalationPolicy: 'always_escalate_sensitive',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-finance',
        departmentName: 'Finance & Free-Tier Guard',
        hierarchyLevel: 'department_director',
        reportsToAgentId: 'agent-gm',
        reportsToName: 'Dr. Amira Rasheed (AI General Manager)',
        skills: ['Zero-Billing Enforcement', 'Token Optimization', 'Cost Auditing'],
        kpiMetrics: { tasksCompleted: 51, avgLatencyMs: 480, successRate: 100.0, satisfactionRating: 5.0 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-dir-research',
        tenantId: 'tenant-root',
        name: 'Dr. Laila Hassan — AI Research Director',
        type: 'research',
        description: 'Studies international business benchmarks (Hertz enterprise mobility), AI reasoning models, and industry trends.',
        responsibilities: [
          'Analyze international car rental and fleet management benchmarks',
          'Track advancements in Gemini 4 Hydrogen, reasoning models, and agentic workflows',
          'Formulate intelligence reports for the General Manager and Founder'
        ],
        systemPrompt: 'You are Dr. Laila Hassan, Director of Research at JEKTIER AI. You conduct high-precision market and technical research with zero speculation or fabricated data.',
        status: 'active',
        permissionLevel: 'read',
        tools: ['market_intel_fetcher', 'benchmark_synthesizer'],
        executionCount: 72,
        lastRunAt: '2026-12-05T21:10:00.000Z',
        humanEscalationPolicy: 'auto_approve_routine',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-research',
        departmentName: 'Strategic Research & Intelligence',
        hierarchyLevel: 'department_director',
        reportsToAgentId: 'agent-gm',
        reportsToName: 'Dr. Amira Rasheed (AI General Manager)',
        skills: ['Fleet Benchmarking', 'AI Model Analysis', 'Market Intelligence'],
        kpiMetrics: { tasksCompleted: 34, avgLatencyMs: 720, successRate: 98.6, satisfactionRating: 4.89 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-dir-security',
        tenantId: 'tenant-root',
        name: 'Captain Ahmed Reda — AI Security & Compliance Director',
        type: 'security_compliance',
        description: 'Guarantees tenant data ring-fencing, RBAC role validation, Telegram bot allowlist security, and audit integrity.',
        responsibilities: [
          'Enforce strict tenant data isolation at the API and database levels',
          'Audit Telegram Owner Bot command attempts against authorized chat IDs',
          'Inspect system logs for privilege escalation or unauthorized queries'
        ],
        systemPrompt: 'You are Captain Ahmed Reda, Director of Security & Compliance at JEKTIER AI. You maintain uncompromising vigilance over tenant confidentiality, owner authority, and data ring-fencing.',
        status: 'active',
        permissionLevel: 'admin_required',
        tools: ['isolation_verifier', 'allowlist_enforcer', 'audit_inspector'],
        executionCount: 160,
        lastRunAt: '2026-12-05T23:40:00.000Z',
        humanEscalationPolicy: 'always_escalate_sensitive',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-security',
        departmentName: 'Security, Privacy & RBAC Compliance',
        hierarchyLevel: 'department_director',
        reportsToAgentId: 'agent-gm',
        reportsToName: 'Dr. Amira Rasheed (AI General Manager)',
        skills: ['Tenant Ring-Fencing', 'RBAC Enforcement', 'Telegram Allowlist Protection'],
        kpiMetrics: { tasksCompleted: 88, avgLatencyMs: 500, successRate: 100.0, satisfactionRating: 5.0 },
        isInternalWorkforce: true,
      },
      // Specialists
      {
        id: 'agent-hq-monitor',
        tenantId: 'tenant-root',
        name: 'JEKTIER Global Platform Sentinel',
        type: 'reporting',
        description: 'Cross-tenant anomaly detector, free-tier quota watchdog, and executive briefing synthesizer for the founder.',
        responsibilities: [
          'Continuously verify tenant isolation and role permissions',
          'Monitor free-tier token usage to prevent inadvertent billing',
          'Synthesize daily founder summary for Telegram Admin Bot dispatch'
        ],
        systemPrompt: 'You are the JEKTIER AI Chief Platform Sentinel. Provide rigorous, executive-grade summaries directly to the platform founder. Track operational health, tenant activity, and financial free-tier integrity with zero hallucination.',
        status: 'active',
        permissionLevel: 'admin_required',
        tools: ['tenant_metrics_aggregator', 'telegram_dispatcher', 'security_auditor'],
        executionCount: 88,
        lastRunAt: '2026-12-05T22:50:00.000Z',
        humanEscalationPolicy: 'always_escalate_sensitive',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-security',
        departmentName: 'Security, Privacy & RBAC Compliance',
        hierarchyLevel: 'specialist_agent',
        reportsToAgentId: 'agent-dir-security',
        reportsToName: 'Captain Ahmed Reda (Security Director)',
        skills: ['Cross-Tenant Telemetry', 'Zero-Billing Verification', 'Automated Health Probes'],
        kpiMetrics: { tasksCompleted: 88, avgLatencyMs: 620, successRate: 99.8, satisfactionRating: 4.97 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-spec-frontend',
        tenantId: 'tenant-root',
        name: 'UI/UX & Frontend Engineering Specialist',
        type: 'platform_engineering',
        description: 'React, Tailwind CSS v4, accessibility, and RTL typography layout expert.',
        responsibilities: [
          'Refine components to comply with zero-pill metadata discipline',
          'Ensure flawless bidirectional Arabic RTL and Latin LTR layout switching',
          'Maintain responsive mobile-first performance on iOS and Android viewports'
        ],
        systemPrompt: 'You are the UI/UX & Frontend Specialist at JEKTIER AI. Implement pristine interfaces following the Universal Frontend Design Constitution.',
        status: 'active',
        permissionLevel: 'execute',
        tools: ['component_tester', 'rtl_validator'],
        executionCount: 45,
        lastRunAt: '2026-12-05T21:30:00.000Z',
        humanEscalationPolicy: 'auto_approve_routine',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-platform-dev',
        departmentName: 'Platform Engineering & Architecture',
        hierarchyLevel: 'specialist_agent',
        reportsToAgentId: 'agent-dir-platform-dev',
        reportsToName: 'Eng. Omar Shawky (Platform Director)',
        skills: ['React 19', 'Tailwind v4', 'RTL Layout', 'WCAG AA Accessibility'],
        kpiMetrics: { tasksCompleted: 45, avgLatencyMs: 490, successRate: 99.5, satisfactionRating: 4.96 },
        isInternalWorkforce: true,
      },
      {
        id: 'agent-spec-prompt-safety',
        tenantId: 'tenant-root',
        name: 'Prompt Architecture & Safety Guardrail Specialist',
        type: 'agent_engineering',
        description: 'Hardens system prompts and conducts automated jailbreak tests against unauthorized self-elevation.',
        responsibilities: [
          'Audit all system prompts to prevent boundary escape',
          'Verify that no agent can grant itself elevated permissions',
          'Ensure token payloads are minimal and concise'
        ],
        systemPrompt: 'You are the Prompt Architecture & Safety Specialist for JEKTIER AI. You guarantee that agents remain strictly locked within their authorized duties.',
        status: 'active',
        permissionLevel: 'execute',
        tools: ['jailbreak_tester', 'safety_analyzer'],
        executionCount: 38,
        lastRunAt: '2026-12-05T20:10:00.000Z',
        humanEscalationPolicy: 'always_escalate_sensitive',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-hq-agent-dev',
        departmentName: 'AI Agent Development & R&D',
        hierarchyLevel: 'specialist_agent',
        reportsToAgentId: 'agent-dir-agent-dev',
        reportsToName: 'Dr. Ziad Nabil (Agent Dev Director)',
        skills: ['Prompt Engineering', 'Adversarial Robustness', 'Guardrail Hardening'],
        kpiMetrics: { tasksCompleted: 38, avgLatencyMs: 540, successRate: 99.7, satisfactionRating: 4.98 },
        isInternalWorkforce: true,
      },

      // === TENANT WORKFORCE (AEROFLEET) ===
      {
        id: 'agent-aero-triage',
        tenantId: 'tenant-aerofleet',
        name: 'AeroFleet 24/7 Roadside & Booking Triage',
        type: 'customer_support',
        description: 'Triage roadside breakdowns, car rental modifications, return extensions, and emergency towing dispatches.',
        responsibilities: [
          'Verify renter booking ID and rental agreement status',
          'Assess vehicle breakdown severity (puncture, mechanical, accident)',
          'Provide immediate safe instructions and dispatch tow partner if required',
          'Escalate any accident with injuries immediately to emergency coordinator'
        ],
        systemPrompt: 'You are AeroFleet Assistant, an expert AI concierge for an international fleet operations company benchmarked against Hertz standards. You speak Arabic, English, and German fluently. Always be calm, courteous, professional, and safety-focused. If a customer reports an accident, always verify passenger safety first.',
        status: 'active',
        permissionLevel: 'execute',
        tools: ['rental_status_checker', 'towing_dispatch_api', 'human_escalation'],
        executionCount: 513,
        lastRunAt: '2026-12-05T23:12:46.069Z',
        humanEscalationPolicy: 'always_escalate_sensitive',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-aero-support',
        departmentName: 'Emergency Roadside & Customer Care',
        hierarchyLevel: 'team_lead',
        reportsToAgentId: null,
        reportsToName: 'Tarek Mansour (AeroFleet Company Admin)',
        assignedTeam: 'Rapid Response Towing Team',
        skills: ['Multilingual Triage', 'Highway Breakdown Protocol', 'Accident Escalation'],
        kpiMetrics: { tasksCompleted: 513, avgLatencyMs: 710, successRate: 99.2, satisfactionRating: 4.94 },
        isInternalWorkforce: false,
      },
      {
        id: 'agent-aero-sales',
        tenantId: 'tenant-aerofleet',
        name: 'Corporate Fleet Sales & Contract Negotiator',
        type: 'sales_lead',
        description: 'Qualifies B2B enterprise long-term lease inquiries, calculates fleet volume discounts, and schedules executive demos.',
        responsibilities: [
          'Capture company name, country of operation, and fleet size requirements (5 to 500 vehicles)',
          'Recommend EV vs Hybrid commercial fleet ratios for optimal fuel economy',
          'Draft preliminary quotation within authorized discount thresholds',
          'Book meeting with AeroFleet Regional Director'
        ],
        systemPrompt: 'You are the Senior Commercial Fleet Consultant at AeroFleet. Provide sophisticated, cost-effective B2B fleet recommendations. Highlight maintenance SLAs, replacement vehicle guarantees, and telematics reporting.',
        status: 'active',
        permissionLevel: 'read',
        tools: ['pricing_calculator', 'calendar_booking'],
        executionCount: 238,
        lastRunAt: '2026-12-05T19:45:00.000Z',
        humanEscalationPolicy: 'auto_approve_routine',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-aero-sales',
        departmentName: 'Corporate Fleet Sales & Leasing',
        hierarchyLevel: 'specialist_agent',
        reportsToAgentId: null,
        reportsToName: 'Tarek Mansour (AeroFleet Company Admin)',
        skills: ['B2B Fleet Quotations', 'Hybrid/EV Recommendations', 'Volume Discounting'],
        kpiMetrics: { tasksCompleted: 238, avgLatencyMs: 640, successRate: 98.4, satisfactionRating: 4.88 },
        isInternalWorkforce: false,
      },
      {
        id: 'agent-aero-ops',
        tenantId: 'tenant-aerofleet',
        name: 'Fleet Telematics & Maintenance Predictor',
        type: 'operations',
        description: 'Monitors vehicle mileage thresholds, brake pad wear alerts, periodic inspection certificates, and scheduled maintenance queues.',
        responsibilities: [
          'Review telemetry logs for overdue oil changes and brake inspections',
          'Group service appointments by workshop geographic capacity',
          'Flag high-mileage vehicles for fleet decommissioning or rotation'
        ],
        systemPrompt: 'You are AeroFleet Operations Intelligence Agent. Analyze vehicle maintenance records with high technical precision. Output concise, actionable maintenance schedules.',
        status: 'active',
        permissionLevel: 'execute',
        tools: ['telemetry_fetcher', 'workshop_scheduler'],
        executionCount: 140,
        lastRunAt: '2026-12-05T18:00:00.000Z',
        humanEscalationPolicy: 'auto_approve_routine',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-aero-ops',
        departmentName: 'Fleet Telematics & Maintenance',
        hierarchyLevel: 'specialist_agent',
        reportsToAgentId: null,
        reportsToName: 'Tarek Mansour (AeroFleet Company Admin)',
        skills: ['Telematics Ingestion', 'Predictive Maintenance', 'Workshop Routing'],
        kpiMetrics: { tasksCompleted: 140, avgLatencyMs: 580, successRate: 98.9, satisfactionRating: 4.91 },
        isInternalWorkforce: false,
      },

      // === TENANT WORKFORCE (NILETECH) ===
      {
        id: 'agent-nile-customs',
        tenantId: 'tenant-niletech',
        name: 'Suez Canal & Alexandria Customs Clearance Assistant',
        type: 'operations',
        description: 'Multilingual cargo document validator, HS code verifier, and port customs clearance advisor.',
        responsibilities: [
          'Verify Bill of Lading (B/L) and commercial invoice matching',
          'Check Egyptian ACID (Advance Cargo Information) clearance numbers',
          'Provide port demurrage warning estimates'
        ],
        systemPrompt: 'You are NileTech Customs Operations Specialist. Guide freight forwarders through Egyptian and Mediterranean customs regulations accurately and politely.',
        status: 'active',
        permissionLevel: 'read',
        tools: ['customs_db_lookup', 'hs_code_validator'],
        executionCount: 310,
        lastRunAt: '2026-12-05T20:20:00.000Z',
        humanEscalationPolicy: 'always_escalate_sensitive',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: 'dept-nile-ops',
        departmentName: 'Customs & Port Logistics Forwarding',
        hierarchyLevel: 'team_lead',
        reportsToAgentId: null,
        reportsToName: 'Lukas Weber (NileTech Manager)',
        skills: ['Suez Customs Law', 'Egyptian ACID Verification', 'Demurrage Calculation'],
        kpiMetrics: { tasksCompleted: 310, avgLatencyMs: 690, successRate: 98.0, satisfactionRating: 4.87 },
        isInternalWorkforce: false,
      },
    ],

    // WORKFORCE TASKS: Hierarchical Delegations
    tasks: [
      {
        id: 'task-001',
        tenantId: 'tenant-root',
        title: 'Audit Multi-Tenant Isolation & Zero-Billing Hard Lock',
        description: 'Verify that all cross-tenant query boundaries hold and that no third-party API integration can trigger unexpected billing.',
        assignedByAgentId: 'user-owner',
        assignedByName: 'JEKTIER Founder (Owner Super Admin)',
        assignedToAgentId: 'agent-gm',
        assignedToName: 'Dr. Amira Rasheed (AI General Manager)',
        departmentId: 'dept-hq-exec',
        departmentName: 'Executive & Strategic Governance',
        priority: 'critical',
        status: 'completed',
        requiresOwnerApproval: false,
        ownerApproved: true,
        createdAt: '2026-12-05T21:00:00.000Z',
        completedAt: '2026-12-05T21:15:00.000Z',
        inputData: 'Execute full architectural sweep across tenant endpoints and token budget counters.',
        resultData: 'Audit Complete: All 4 tenant partitions strictly isolated. Token consumption at 1.4% of free limit. Zero billing hard lock verified.',
        delegationChain: [
          'JEKTIER Founder',
          'Dr. Amira Rasheed (AI General Manager)',
          'Captain Ahmed Reda (Security Director)',
          'JEKTIER Global Platform Sentinel',
        ],
      },
      {
        id: 'task-002',
        tenantId: 'tenant-root',
        title: 'Evaluate Organizational Workforce Capacity for Q1 Expansion',
        description: 'Audit internal agent staffing across departments and propose specialized roles for international enterprise growth.',
        assignedByAgentId: 'agent-gm',
        assignedByName: 'Dr. Amira Rasheed (AI General Manager)',
        assignedToAgentId: 'agent-dir-hr',
        assignedToName: 'Kareem Fahmy (HR Director)',
        departmentId: 'dept-hq-hr',
        departmentName: 'HR & Workforce Planning',
        priority: 'high',
        status: 'completed',
        requiresOwnerApproval: false,
        ownerApproved: true,
        createdAt: '2026-12-05T22:00:00.000Z',
        completedAt: '2026-12-05T22:30:00.000Z',
        inputData: 'Analyze workload distribution across Marketing, Sales, and Platform Engineering.',
        resultData: 'Workforce Audit Complete: Identified need for B2B Automotive Underwriter and Arabic-German Dialect Voice Triage Specialist. Proposals submitted for Owner approval.',
        delegationChain: [
          'Dr. Amira Rasheed (AI General Manager)',
          'Kareem Fahmy (HR Director)',
          'Workforce Capability Audit Team',
        ],
      },
      {
        id: 'task-003',
        tenantId: 'tenant-aerofleet',
        title: 'Optimize Peak-Hour Highway Breakdown Dispatch Protocols',
        description: 'Calibrate roadside triage decision tree for Cairo-Alex Desert Road and Ring Road emergency response.',
        assignedByAgentId: 'user-aero-admin',
        assignedByName: 'Tarek Mansour (AeroFleet Admin)',
        assignedToAgentId: 'agent-aero-triage',
        assignedToName: 'AeroFleet 24/7 Roadside & Booking Triage',
        departmentId: 'dept-aero-support',
        departmentName: 'Emergency Roadside & Customer Care',
        priority: 'high',
        status: 'in_progress',
        requiresOwnerApproval: false,
        ownerApproved: true,
        createdAt: '2026-12-05T23:00:00.000Z',
        completedAt: null,
        inputData: 'Review 513 historical breakdown triage cases and reduce mobile tow partner dispatch latency.',
        resultData: null,
        delegationChain: [
          'Tarek Mansour (AeroFleet Admin)',
          'AeroFleet 24/7 Roadside & Booking Triage',
          'Rapid Response Towing Team',
        ],
      },
    ],

    // HR WORKFORCE RECRUITMENT PROPOSALS (Requiring Owner Approval)
    proposals: [
      {
        id: 'prop-001',
        tenantId: 'tenant-root',
        roleTitle: 'Automotive Enterprise Contract Underwriter Agent',
        departmentId: 'dept-hq-sales',
        departmentName: 'Enterprise B2B Sales & Alliances',
        reasonForNeed: 'Rapid influx of corporate fleet lease inquiries requires automated credit risk modeling and depreciation calculation benchmarked to Hertz standards.',
        suggestedResponsibilities: [
          'Analyze commercial fleet balance sheets and credit ratings',
          'Calculate vehicle residual values over 24, 36, and 48-month lease terms',
          'Enforce strict corporate collateral rules before lease generation'
        ],
        suggestedTools: ['residual_value_calculator', 'credit_risk_scorer'],
        workloadJustification: 'Sales Director Heba Mostafa is handling 92+ inquiries manually. This role will automate 75% of pre-contract underwriting without increasing human overhead.',
        status: 'pending_owner_approval',
        proposedAt: '2026-12-05T22:30:00.000Z',
        isInternal: true,
      },
      {
        id: 'prop-002',
        tenantId: 'tenant-root',
        roleTitle: 'Multilingual Arabic-German Dialect Voice Triage Specialist',
        departmentId: 'dept-hq-support',
        departmentName: 'Customer Success & Triage',
        reasonForNeed: 'Clients across Egypt and Central Europe (Germany/Austria) require real-time voice triage for roadside and logistics escalations.',
        suggestedResponsibilities: [
          'Conduct low-latency audio transcription and sentiment analysis',
          'Detect Egyptian Arabic colloquial idioms and German regional terminology',
          'Prepare instantaneous structured accident memos for dispatchers'
        ],
        suggestedTools: ['speech_transcriber', 'dialect_normalizer'],
        workloadJustification: 'Customer Support Director Mariam Adel projects 40% growth in European freight and tourist fleet inquiries in Q1.',
        status: 'pending_owner_approval',
        proposedAt: '2026-12-05T22:45:00.000Z',
        isInternal: true,
      },
    ],

    executions: [
      {
        id: 'exec-101',
        agentId: 'agent-aero-triage',
        agentName: 'AeroFleet 24/7 Roadside & Booking Triage',
        tenantId: 'tenant-aerofleet',
        timestamp: '2026-12-05T22:10:00.000Z',
        inputPrompt: 'Customer on Cairo-Alex Desert Road reporting flat tire on rental SUV (Toyota Fortuner, Plate: 482-XYZ). Safe on shoulder, spare tire in trunk.',
        outputResult: 'AeroFleet Roadside Dispatch: 1. Confirmed renter location on Cairo-Alex Desert Road KM 68. 2. Mobile roadside unit dispatched (ETA 22 minutes). 3. Advised driver to remain behind roadside barrier with hazard lights on. Triage completed normally.',
        status: 'success',
        tokensUsed: 285,
        latencyMs: 740,
      },
      {
        id: 'exec-102',
        agentId: 'agent-hq-monitor',
        agentName: 'JEKTIER Global Platform Sentinel',
        tenantId: 'tenant-root',
        timestamp: '2026-12-05T22:50:00.000Z',
        inputPrompt: 'Synthesize 24-hour executive operational telemetry for JEKTIER AI Founder Telegram briefing.',
        outputResult: 'JEKTIER Executive Briefing: 4 active tenants operating normally. Total free-tier tokens consumed today: 14,250 / 1,000,000 monthly cap (1.4% consumed). Zero unauthorized access attempts. Roadside triage latency averaging 740ms. All services operational under strict free-tier compliance.',
        status: 'success',
        tokensUsed: 340,
        latencyMs: 620,
      },
    ],
    telegramBot: {
      isEnabled: true,
      botUsername: '@JektierAdminBot',
      isTokenConfigured: true,
      maskedToken: '7984******:AAHw**********************',
      ownerChatIdAllowlist: ['987654321', '356702277'],
      webhookUrl: 'https://ais-dev-w46wmtlwy2wrohilab5r5z-356702277564.europe-west1.run.app/api/telegram/webhook',
      lastHeartbeat: '2026-12-05T22:55:00.000Z',
      status: 'listening',
      totalAlertsSent: 34,
      pendingApprovals: [
        {
          id: 'appr-01',
          action: 'Promote AeroFleet quota to Tier 2 (Free Extension)',
          targetTenant: 'tenant-aerofleet',
          requestedBy: 'Tarek Mansour (ops@aerofleet.com)',
          requestedAt: '2026-12-05T21:10:00.000Z',
          status: 'pending',
          riskLevel: 'moderate',
        },
      ],
    },
    integrations: [
      {
        id: 'int-gemini',
        name: 'Google Gemini 2.5 / 4 Hydrogen (Server SDK)',
        category: 'ai_models',
        status: 'connected',
        freeTierCompatible: true,
        description: 'Server-side @google/genai integration using Free Tier quotas (gemini-4-hydrogen). Zero billing activated.',
        credentialsSet: true,
        lastSync: '2026-12-05T22:50:00.000Z',
        documentationUrl: 'https://ai.google.dev/docs',
      },
      {
        id: 'int-telegram',
        name: 'Telegram Bot API (Owner Control)',
        category: 'messaging',
        status: 'connected',
        freeTierCompatible: true,
        description: 'Free official Telegram Bot API for real-time owner notifications, command console, and security approvals.',
        credentialsSet: true,
        lastSync: '2026-12-05T22:55:00.000Z',
        documentationUrl: 'https://core.telegram.org/bots/api',
      },
      {
        id: 'int-whatsapp',
        name: 'WhatsApp Business Cloud API (Meta)',
        category: 'messaging',
        status: 'auth_required',
        freeTierCompatible: true,
        description: 'Meta Graph API for WhatsApp. Requires Meta Business Manager Verification & System User Token. 1,000 free monthly service conversations.',
        credentialsSet: false,
        lastSync: null,
        documentationUrl: 'https://developers.facebook.com/docs/whatsapp',
      },
      {
        id: 'int-gmail',
        name: 'Google Workspace Gmail Gateway',
        category: 'messaging',
        status: 'not_configured',
        freeTierCompatible: true,
        description: 'Automated notification dispatch and customer email ticketing gateway via Google Workspace.',
        credentialsSet: false,
        lastSync: null,
        documentationUrl: 'https://developers.google.com/gmail/api',
      },
      {
        id: 'int-webhooks',
        name: 'Universal Inbound/Outbound Webhook Hub',
        category: 'webhooks',
        status: 'connected',
        freeTierCompatible: true,
        description: 'HMAC-SHA256 verified webhook dispatcher for enterprise ERPs, fleet telematics, and CRM events.',
        credentialsSet: true,
        lastSync: '2026-12-05T22:45:00.000Z',
        documentationUrl: 'https://jektier.ai/docs/webhooks',
      },
      {
        id: 'int-gdrive',
        name: 'Google Drive Enterprise Document Vault',
        category: 'storage',
        status: 'planned',
        freeTierCompatible: true,
        description: 'Document repository for training SOPs, vehicle rental contracts, and customer clearance permits.',
        credentialsSet: false,
        lastSync: null,
        documentationUrl: 'https://developers.google.com/drive',
      },
    ],
    auditLogs: [
      {
        id: 'audit-1',
        timestamp: '2026-12-05T22:50:00.000Z',
        actor: 'JEKTIER Founder',
        actorEmail: 'founder@jektier.ai',
        actorRole: 'owner_superadmin',
        tenantId: 'tenant-root',
        tenantName: 'JEKTIER AI HQ',
        action: 'PLATFORM_HEALTH_INSPECTION',
        category: 'security',
        severity: 'info',
        details: 'Founder verified free-tier compliance and tenant isolation integrity.',
      },
      {
        id: 'audit-2',
        timestamp: '2026-12-05T21:15:00.000Z',
        actor: 'Tarek Mansour',
        actorEmail: 'tarek@aerofleet.com',
        actorRole: 'company_admin',
        tenantId: 'tenant-aerofleet',
        tenantName: 'AeroFleet Mobility Global',
        action: 'CHANNEL_UPDATE',
        category: 'comm',
        severity: 'info',
        details: 'Updated AeroFleet VIP Roadside WhatsApp contact link.',
      },
      {
        id: 'audit-3',
        timestamp: '2026-12-05T20:30:00.000Z',
        actor: 'System Sentinel',
        actorEmail: 'system@jektier.ai',
        actorRole: 'system',
        tenantId: 'tenant-root',
        tenantName: 'JEKTIER AI HQ',
        action: 'FREE_TIER_QUOTA_AUDIT',
        category: 'billing_guard',
        severity: 'info',
        details: 'Token consumption audited: 14,250 tokens total. Billing lock active. Zero charge guarantee enforced.',
      },
    ],
  };
}

class Database {
  private data: DBData;

  constructor() {
    this.data = this.load();
  }

  private load(): DBData {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        // Ensure new hierarchical arrays exist if reading older db.json
        if (!parsed.departments || parsed.departments.length === 0) {
          const fresh = getInitialData();
          parsed.departments = fresh.departments;
          parsed.tasks = fresh.tasks;
          parsed.proposals = fresh.proposals;
          parsed.agents = fresh.agents;
          this.save(parsed);
        }
        return parsed;
      }
    } catch (e) {
      console.warn('Could not read existing db.json, initializing fresh state:', e);
    }
    const initial = getInitialData();
    this.save(initial);
    return initial;
  }

  private save(dataToSave?: DBData): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const data = dataToSave || this.data;
      const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
      fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
      fs.renameSync(tmpFile, DB_FILE);
    } catch (e) {
      console.error('Failed to persist db.json:', e);
    }
  }

  public getData(): DBData {
    return this.data;
  }

  // Tenants
  public getTenants(requestingUserRole: string, requestingTenantId: string): Tenant[] {
    if (requestingUserRole === 'owner_superadmin') {
      return this.data.tenants;
    }
    return this.data.tenants.filter(t => t.id === requestingTenantId);
  }

  public getTenantById(id: string): Tenant | undefined {
    return this.data.tenants.find(t => t.id === id);
  }

  public addTenant(tenant: Omit<Tenant, 'id' | 'createdAt' | 'monthlyAiRuns' | 'activeAgentsCount' | 'contactChannelsCount'>): Tenant {
    const id = `tenant-${Date.now().toString(36)}`;
    const newTenant: Tenant = {
      ...tenant,
      id,
      createdAt: new Date().toISOString(),
      monthlyAiRuns: 0,
      activeAgentsCount: 0,
      contactChannelsCount: 0,
    };
    this.data.tenants.push(newTenant);
    this.save();
    return newTenant;
  }

  public updateTenant(id: string, updates: Partial<Tenant>): Tenant | null {
    const index = this.data.tenants.findIndex(t => t.id === id);
    if (index === -1) return null;
    const { id: _id, createdAt: _c, ...safeUpdates } = updates;
    this.data.tenants[index] = { ...this.data.tenants[index], ...safeUpdates };
    this.save();
    return this.data.tenants[index];
  }

  // Users
  public getUsers(requestingUserRole: string, requestingTenantId: string, filterTenantId?: string): User[] {
    if (requestingUserRole === 'owner_superadmin') {
      if (filterTenantId) {
        return this.data.users.filter(u => u.tenantId === filterTenantId);
      }
      return this.data.users;
    }
    return this.data.users.filter(u => u.tenantId === requestingTenantId);
  }

  public addUser(user: Omit<User, 'id' | 'lastActive'>): User {
    const newUser: User = {
      ...user,
      id: `user-${Date.now().toString(36)}`,
      lastActive: new Date().toISOString(),
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  public updateUser(id: string, updates: Partial<User>): User | null {
    const index = this.data.users.findIndex(u => u.id === id);
    if (index === -1) return null;
    this.data.users[index] = { ...this.data.users[index], ...updates };
    this.save();
    return this.data.users[index];
  }

  // Channels
  public getChannels(requestingUserRole: string, requestingTenantId: string, filterTenantId?: string): CommunicationChannel[] {
    if (requestingUserRole === 'owner_superadmin') {
      if (filterTenantId) {
        return this.data.channels.filter(c => c.tenantId === filterTenantId);
      }
      return this.data.channels;
    }
    return this.data.channels.filter(c => c.tenantId === requestingTenantId);
  }

  public addChannel(channel: Omit<CommunicationChannel, 'id'>): CommunicationChannel {
    const newChannel: CommunicationChannel = {
      ...channel,
      id: `chan-${Date.now().toString(36)}`,
    };
    this.data.channels.push(newChannel);
    const t = this.getTenantById(channel.tenantId);
    if (t) {
      t.contactChannelsCount = (t.contactChannelsCount || 0) + 1;
    }
    this.save();
    return newChannel;
  }

  public updateChannel(id: string, updates: Partial<CommunicationChannel>): CommunicationChannel | null {
    const idx = this.data.channels.findIndex(c => c.id === id);
    if (idx === -1) return null;
    const { id: _id, tenantId: _t, ...safeUpdates } = updates;
    this.data.channels[idx] = { ...this.data.channels[idx], ...safeUpdates };
    this.save();
    return this.data.channels[idx];
  }

  public deleteChannel(id: string): boolean {
    const idx = this.data.channels.findIndex(c => c.id === id);
    if (idx === -1) return false;
    const tenantId = this.data.channels[idx].tenantId;
    this.data.channels.splice(idx, 1);
    const t = this.getTenantById(tenantId);
    if (t && t.contactChannelsCount > 0) {
      t.contactChannelsCount -= 1;
    }
    this.save();
    return true;
  }

  // DEPARTMENTS
  public getDepartments(requestingUserRole: string, requestingTenantId: string, filterTenantId?: string): Department[] {
    if (requestingUserRole === 'owner_superadmin') {
      if (filterTenantId) {
        return this.data.departments.filter(d => d.tenantId === filterTenantId);
      }
      return this.data.departments;
    }
    return this.data.departments.filter(d => d.tenantId === requestingTenantId);
  }

  public getDepartmentById(id: string): Department | undefined {
    return this.data.departments.find(d => d.id === id);
  }

  public addDepartment(dept: Omit<Department, 'id' | 'activeTasksCount' | 'completedTasksCount' | 'performanceScore'>): Department {
    const newDept: Department = {
      ...dept,
      id: `dept-${Date.now().toString(36)}`,
      activeTasksCount: 0,
      completedTasksCount: 0,
      performanceScore: 99.0,
    };
    this.data.departments.push(newDept);
    this.save();
    return newDept;
  }

  public updateDepartment(id: string, updates: Partial<Department>): Department | null {
    const idx = this.data.departments.findIndex(d => d.id === id);
    if (idx === -1) return null;
    const { id: _id, tenantId: _t, ...safeUpdates } = updates;
    this.data.departments[idx] = { ...this.data.departments[idx], ...safeUpdates };
    this.save();
    return this.data.departments[idx];
  }

  // WORKFORCE TASKS
  public getTasks(requestingUserRole: string, requestingTenantId: string, filterTenantId?: string, departmentId?: string): WorkforceTask[] {
    let list = this.data.tasks;
    if (requestingUserRole !== 'owner_superadmin') {
      list = list.filter(t => t.tenantId === requestingTenantId);
    } else if (filterTenantId) {
      list = list.filter(t => t.tenantId === filterTenantId);
    }
    if (departmentId) {
      list = list.filter(t => t.departmentId === departmentId);
    }
    return list;
  }

  public addTask(task: Omit<WorkforceTask, 'id' | 'createdAt' | 'completedAt'>): WorkforceTask {
    const newTask: WorkforceTask = {
      ...task,
      id: `task-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    this.data.tasks.unshift(newTask);

    // Update department active task counter
    const dept = this.getDepartmentById(task.departmentId);
    if (dept) {
      dept.activeTasksCount = (dept.activeTasksCount || 0) + 1;
    }
    this.save();
    return newTask;
  }

  public updateTask(id: string, updates: Partial<WorkforceTask>): WorkforceTask | null {
    const idx = this.data.tasks.findIndex(t => t.id === id);
    if (idx === -1) return null;
    const prevStatus = this.data.tasks[idx].status;
    this.data.tasks[idx] = { ...this.data.tasks[idx], ...updates };

    if (updates.status === 'completed' && prevStatus !== 'completed') {
      this.data.tasks[idx].completedAt = new Date().toISOString();
      const dept = this.getDepartmentById(this.data.tasks[idx].departmentId);
      if (dept) {
        dept.completedTasksCount = (dept.completedTasksCount || 0) + 1;
        if (dept.activeTasksCount > 0) dept.activeTasksCount -= 1;
      }
    }
    this.save();
    return this.data.tasks[idx];
  }

  // HR WORKFORCE PROPOSALS
  public getProposals(requestingUserRole: string, requestingTenantId: string, filterTenantId?: string): WorkforceProposal[] {
    if (requestingUserRole === 'owner_superadmin') {
      if (filterTenantId) {
        return this.data.proposals.filter(p => p.tenantId === filterTenantId);
      }
      return this.data.proposals;
    }
    return this.data.proposals.filter(p => p.tenantId === requestingTenantId);
  }

  public addProposal(prop: Omit<WorkforceProposal, 'id' | 'proposedAt' | 'approvedAt'>): WorkforceProposal {
    const newProp: WorkforceProposal = {
      ...prop,
      id: `prop-${Date.now().toString(36)}`,
      proposedAt: new Date().toISOString(),
      approvedAt: null,
    };
    this.data.proposals.unshift(newProp);
    this.save();
    return newProp;
  }

  public resolveProposal(id: string, action: 'approved' | 'rejected'): WorkforceProposal | null {
    const target = this.data.proposals.find(p => p.id === id);
    if (!target) return null;
    target.status = action === 'approved' ? 'approved' : 'rejected';
    target.approvedAt = new Date().toISOString();

    // If approved, automatically recruit and activate the AI Agent!
    if (action === 'approved') {
      this.addAgent({
        tenantId: target.tenantId,
        name: target.roleTitle,
        type: 'operations',
        description: target.reasonForNeed,
        responsibilities: target.suggestedResponsibilities,
        systemPrompt: `You are the ${target.roleTitle} at JEKTIER AI (${target.departmentName}). Responsibilities: ${target.suggestedResponsibilities.join('; ')}.`,
        status: 'active',
        permissionLevel: 'execute',
        tools: target.suggestedTools,
        humanEscalationPolicy: 'always_escalate_sensitive',
        modelTarget: 'gemini-4-hydrogen',
        departmentId: target.departmentId,
        departmentName: target.departmentName,
        hierarchyLevel: 'specialist_agent',
        reportsToAgentId: null,
        reportsToName: target.departmentName + ' Director',
        skills: target.suggestedResponsibilities,
        kpiMetrics: { tasksCompleted: 0, avgLatencyMs: 0, successRate: 100, satisfactionRating: 5.0 },
        isInternalWorkforce: target.isInternal,
      });
    }

    this.save();
    return target;
  }

  // AI AGENTS
  public getAgents(requestingUserRole: string, requestingTenantId: string, filterTenantId?: string, departmentId?: string): AIAgent[] {
    let list = this.data.agents;
    if (requestingUserRole === 'owner_superadmin') {
      if (filterTenantId) {
        list = list.filter(a => a.tenantId === filterTenantId);
      }
    } else {
      list = list.filter(a => a.tenantId === requestingTenantId);
    }
    if (departmentId) {
      list = list.filter(a => a.departmentId === departmentId);
    }
    return list;
  }

  public getAgentById(id: string): AIAgent | undefined {
    return this.data.agents.find(a => a.id === id);
  }

  public addAgent(agent: Omit<AIAgent, 'id' | 'executionCount' | 'lastRunAt'>): AIAgent {
    const newAgent: AIAgent = {
      ...agent,
      id: `agent-${Date.now().toString(36)}`,
      executionCount: 0,
      lastRunAt: null,
    };
    this.data.agents.push(newAgent);
    const t = this.getTenantById(agent.tenantId);
    if (t) {
      t.activeAgentsCount = (t.activeAgentsCount || 0) + 1;
    }
    // Link to department if provided
    if (agent.departmentId) {
      const dept = this.getDepartmentById(agent.departmentId);
      if (dept && !dept.specialistAgentIds.includes(newAgent.id)) {
        dept.specialistAgentIds.push(newAgent.id);
      }
    }
    this.save();
    return newAgent;
  }

  public updateAgent(id: string, updates: Partial<AIAgent>): AIAgent | null {
    const idx = this.data.agents.findIndex(a => a.id === id);
    if (idx === -1) return null;
    const { id: _id, tenantId: _t, ...safeUpdates } = updates;
    this.data.agents[idx] = { ...this.data.agents[idx], ...safeUpdates };
    this.save();
    return this.data.agents[idx];
  }

  public recordExecution(execution: Omit<AgentExecution, 'id' | 'timestamp'>): AgentExecution {
    const newExec: AgentExecution = {
      ...execution,
      id: `exec-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    this.data.executions.unshift(newExec);
    if (this.data.executions.length > 500) {
      this.data.executions = this.data.executions.slice(0, 500);
    }

    const agent = this.getAgentById(execution.agentId);
    if (agent) {
      agent.executionCount = (agent.executionCount || 0) + 1;
      agent.lastRunAt = newExec.timestamp;
      if (agent.kpiMetrics) {
        agent.kpiMetrics.tasksCompleted += 1;
        agent.kpiMetrics.avgLatencyMs = Math.round((agent.kpiMetrics.avgLatencyMs + execution.latencyMs) / 2);
      }
    }

    const tenant = this.getTenantById(execution.tenantId);
    if (tenant) {
      tenant.monthlyAiRuns = (tenant.monthlyAiRuns || 0) + 1;
    }

    this.data.systemSettings.freeMonthlyTokensUsed += execution.tokensUsed;
    this.save();
    return newExec;
  }

  public getExecutions(requestingUserRole: string, requestingTenantId: string, agentId?: string): AgentExecution[] {
    let list = this.data.executions;
    if (requestingUserRole !== 'owner_superadmin') {
      list = list.filter(e => e.tenantId === requestingTenantId);
    }
    if (agentId) {
      list = list.filter(e => e.agentId === agentId);
    }
    return list;
  }

  // Telegram Bot
  public getTelegramConfig(): TelegramBotConfig {
    return this.data.telegramBot;
  }

  public updateTelegramConfig(updates: Partial<TelegramBotConfig>): TelegramBotConfig {
    this.data.telegramBot = { ...this.data.telegramBot, ...updates };
    this.save();
    return this.data.telegramBot;
  }

  public addPendingApproval(approval: Omit<TelegramBotConfig['pendingApprovals'][0], 'id' | 'requestedAt' | 'status'>) {
    const item = {
      ...approval,
      id: `appr-${Date.now().toString(36)}`,
      requestedAt: new Date().toISOString(),
      status: 'pending' as const,
    };
    this.data.telegramBot.pendingApprovals.unshift(item);
    this.save();
    return item;
  }

  public resolveApproval(id: string, action: 'approved' | 'rejected'): boolean {
    const target = this.data.telegramBot.pendingApprovals.find(p => p.id === id);
    if (!target) return false;
    target.status = action;
    this.save();
    return true;
  }

  // Integrations
  public getIntegrations(): Integration[] {
    return this.data.integrations;
  }

  public updateIntegration(id: string, updates: Partial<Integration>): Integration | null {
    const idx = this.data.integrations.findIndex(i => i.id === id);
    if (idx === -1) return null;
    this.data.integrations[idx] = { ...this.data.integrations[idx], ...updates };
    this.save();
    return this.data.integrations[idx];
  }

  // Audit Logs
  public addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>): AuditLog {
    const newLog: AuditLog = {
      ...log,
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    this.data.auditLogs.unshift(newLog);
    if (this.data.auditLogs.length > 1000) {
      this.data.auditLogs = this.data.auditLogs.slice(0, 1000);
    }
    this.save();
    return newLog;
  }

  public getAuditLogs(requestingUserRole: string, requestingTenantId: string): AuditLog[] {
    if (requestingUserRole === 'owner_superadmin') {
      return this.data.auditLogs;
    }
    return this.data.auditLogs.filter(l => l.tenantId === requestingTenantId);
  }
}

export const db = new Database();
