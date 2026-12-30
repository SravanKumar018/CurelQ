import type { UserRole } from '@/types';

export const ROLE_HOME_PATHS: Record<UserRole, string> = {
  patient: '/patient',
  doctor: '/doctor',
  nurse: '/nurse',
  admin: '/admin',
};

export const VALID_ROLES: UserRole[] = ['patient', 'doctor', 'nurse', 'admin'];

/**
 * When `NEXT_PUBLIC_STRICT_AUTH=true`, all portal routes (/patient, /doctor, /nurse, /admin)
 * and internal API routes enforce Supabase Auth + `app_metadata.role` RBAC.
 * When unset/false (default demo & hackathon mode), all 4 portals are directly accessible
 * with live Supabase database sync and a 1-click top-bar Role Switcher.
 */
export function isStrictAuthEnabled(): boolean {
  return process.env.NEXT_PUBLIC_STRICT_AUTH === 'true';
}

export function isValidRole(value: unknown): value is UserRole {
  return typeof value === 'string' && VALID_ROLES.includes(value as UserRole);
}

/**
 * Extracts a trusted role from JWT `app_metadata` claims ONLY.
 * Never reads `user_metadata` because users can modify their own `user_metadata`.
 */
export function getRoleFromClaims(claims: Record<string, unknown> | null | undefined): UserRole {
  if (!claims) return 'patient';
  const appMeta = claims.app_metadata as Record<string, unknown> | undefined;
  const candidate = appMeta?.role;
  return isValidRole(candidate) ? candidate : 'patient';
}

/**
 * Prevents open-redirect vulnerabilities by allowing only relative same-origin paths.
 */
export function getSafeNextPath(rawNext: string | null | undefined, fallback = '/'): string {
  if (!rawNext || typeof rawNext !== 'string') return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  return trimmed;
}

/**
 * Builds user initials from a full name or email address.
 */
export function buildInitials(nameOrEmail: string): string {
  const cleaned = nameOrEmail.trim();
  if (!cleaned) return 'MP';
  const parts = cleaned.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}
