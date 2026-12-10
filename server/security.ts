import type { NextFunction, Request, Response } from 'express';

// Allowed RBAC roles across JEKTIER AI
export const ALLOWED_ROLES = [
  'owner_superadmin',
  'company_admin',
  'manager',
  'employee',
  'support_agent',
  'readonly',
] as const;

export type ValidRole = (typeof ALLOWED_ROLES)[number];

export const ALLOWED_TENANT_TIERS = ['Enterprise', 'Scale', 'Starter', 'Free Sandbox'] as const;
export const ALLOWED_TENANT_STATUSES = ['active', 'suspended', 'provisioning'] as const;
export const ALLOWED_CHANNEL_TYPES = [
  'whatsapp',
  'telegram',
  'messenger',
  'facebook',
  'instagram',
  'email',
  'phone',
  'website',
  'youtube',
  'tiktok',
  'linkedin',
  'custom',
] as const;
export const ALLOWED_VISIBILITIES = ['public', 'internal', 'archived'] as const;
export const ALLOWED_CONFIG_STATUSES = [
  'not_configured',
  'link_configured',
  'auth_required',
  'connected',
  'connection_error',
] as const;
export const ALLOWED_PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;
export const ALLOWED_TASK_STATUSES = ['pending', 'in_progress', 'completed', 'escalated', 'failed'] as const;
export const ALLOWED_PERMISSION_LEVELS = ['read', 'execute', 'admin_required'] as const;
export const ALLOWED_ESCALATION_POLICIES = [
  'always_escalate_sensitive',
  'escalate_on_negative_sentiment',
  'auto_approve_routine',
] as const;
export const ALLOWED_AGENT_TYPES = [
  'customer_support',
  'sales_lead',
  'appointment',
  'operations',
  'research',
  'marketing',
  'reporting',
  'internal_assistant',
  'general_management',
  'hr_workforce',
  'agent_engineering',
  'platform_engineering',
  'finance_guard',
  'security_compliance',
] as const;
export const ALLOWED_INTEGRATION_STATUSES = [
  'connected',
  'auth_required',
  'not_configured',
  'planned',
  'error',
] as const;

// Trusted preview personas synchronized with client AuthContext
export const VERIFIED_DEMO_PERSONAS: Record<string, { id: string; name: string; role: ValidRole; tenantId: string }> = {
  'founder@jektier.ai': {
    id: 'user-owner',
    name: 'JEKTIER Founder',
    role: 'owner_superadmin',
    tenantId: 'tenant-root',
  },
  'tarek@aerofleet.com': {
    id: 'user-aero-admin',
    name: 'Tarek Mansour',
    role: 'company_admin',
    tenantId: 'tenant-aerofleet',
  },
  'lukas@niletech.de': {
    id: 'user-nile-mgr',
    name: 'Lukas Weber',
    role: 'manager',
    tenantId: 'tenant-niletech',
  },
  'mona@aerofleet.com': {
    id: 'user-aero-support',
    name: 'Mona Kassem',
    role: 'support_agent',
    tenantId: 'tenant-aerofleet',
  },
  'auditor@external.eu': {
    id: 'user-readonly',
    name: 'Audit Inspector',
    role: 'readonly',
    tenantId: 'tenant-aerofleet',
  },
};

/**
 * Strip ASCII control characters (except newlines/tabs when allowed), null bytes,
 * and enforce strict length bounds to neutralize injection payloads.
 */
export function sanitizeString(value: unknown, maxLength = 500, allowNewlines = false): string {
  if (typeof value !== 'string') return '';
  const pattern = allowNewlines
    ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
    : /[\u0000-\u001F\u007F]/g;
  return value.replace(pattern, '').trim().slice(0, maxLength);
}

export function sanitizeStringArray(value: unknown, maxItems = 25, maxItemLength = 200): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => sanitizeString(item, maxItemLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  return /^[^\s@<>()[\]\\,;:\s@"]+@[^\s@<>()[\]\\,;:\s@"]+\.[^\s@<>()[\]\\,;:\s@"]{2,}$/.test(email);
}

export function isValidId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{2,80}$/.test(id);
}

export function isSafeContactOrUrl(value: string): boolean {
  if (!value || value.length > 300) return false;
  const lower = value.trim().toLowerCase();
  // Explicitly reject executable/script URI schemes
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    return false;
  }
  return true;
}

export function isEnumValue<T extends readonly string[]>(value: unknown, allowed: T): value is T[number] {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

export function pickAllowed<T extends Record<string, any>>(
  source: unknown,
  allowedKeys: readonly (keyof T)[]
): Partial<T> {
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return {};
  }
  const result: Partial<T> = {};
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      result[key] = (source as Record<string, any>)[key as string];
    }
  }
  return result;
}

/**
 * In-memory sliding-window rate limiter per IP + bucket key.
 * Prevents abuse, brute-force, and AI quota exhaustion without paid external stores.
 */
interface RateBucket {
  timestamps: number[];
}

export function createRateLimiter(options: {
  name: string;
  windowMs: number;
  maxRequests: number;
  message?: string;
}) {
  const buckets = new Map<string, RateBucket>();

  // Periodic garbage collection for expired buckets
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - options.windowMs;
    for (const [key, bucket] of buckets.entries()) {
      bucket.timestamps = bucket.timestamps.filter(ts => ts > cutoff);
      if (bucket.timestamps.length === 0) {
        buckets.delete(key);
      }
    }
  }, Math.max(30_000, options.windowMs));
  cleanupTimer.unref?.();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const cutoff = now - options.windowMs;
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
    const bucketKey = `${options.name}:${clientIp}`;

    const bucket = buckets.get(bucketKey) || { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter(ts => ts > cutoff);

    if (bucket.timestamps.length >= options.maxRequests) {
      const oldest = bucket.timestamps[0] || now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
      res.setHeader('X-RateLimit-Remaining', '0');
      return res.status(429).json({
        error: options.message || 'Rate limit exceeded. Please wait before retrying.',
        retryAfterSeconds: retryAfterSec,
      });
    }

    bucket.timestamps.push(now);
    buckets.set(bucketKey, bucket);

    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, options.maxRequests - bucket.timestamps.length)));
    next();
  };
}
