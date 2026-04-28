/**
 * JWT helpers for React Native / Expo.
 * The `jwt-decode` package is already in dependencies — we use it here so
 * SecureStore reads are not needed just to inspect the payload.
 */

import { jwtDecode } from 'jwt-decode';

interface JWTPayload {
  sub?: string;
  role?: string;
  exp?: number;
  iat?: number;
  [key: string]: unknown;
}

/** Returns the decoded payload, or null if the token is missing or malformed. */
export function decodeToken(token: string | null): JWTPayload | null {
  if (!token) return null;
  try {
    return jwtDecode<JWTPayload>(token);
  } catch {
    return null;
  }
}

/**
 * Returns true if the token is missing, malformed, or its `exp` is in the
 * past (30-second grace window to account for clock skew).
 */
export function isTokenExpired(token: string | null): boolean {
  if (!token) return true;
  const payload = decodeToken(token);
  if (!payload?.exp) return true;
  return Date.now() / 1000 > payload.exp - 30;
}

/**
 * Extracts the `role` claim from the JWT payload.
 * Returns null for missing / malformed tokens.
 */
export function getRoleFromToken(token: string | null): string | null {
  return decodeToken(token)?.role ?? null;
}

/**
 * Returns the correct API path prefix for report endpoints.
 *   patient   → /patient/reports
 *   doctor    → /reports
 *   org_admin → /reports
 */
export function getReportApiBase(token: string | null): string {
  const role = getRoleFromToken(token);
  return role === 'patient' ? '/patient/reports' : '/reports';
}
