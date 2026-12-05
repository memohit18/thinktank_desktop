export type TokenPayload = {
  sub?: string;
  email?: string;
  role?: string;
  exp?: number;
  iat?: number;
};

function base64UrlToBytes(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    '=',
  );
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function decodeTokenPayload(token: string): TokenPayload | null {
  try {
    const [, payload] = token.split('.');
    if (!payload) return null;

    const json = new TextDecoder().decode(base64UrlToBytes(payload));
    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}

export function isAccessTokenValid(token: string | undefined | null) {
  if (!token) return false;

  const payload = decodeTokenPayload(token);
  if (!payload?.exp) return false;

  // Small clock-skew grace so we don't flip invalid a second early.
  return payload.exp * 1000 > Date.now() + 5_000;
}

export function isRefreshTokenValid(token: string | undefined | null) {
  if (!token) return false;

  const payload = decodeTokenPayload(token);
  // Opaque / undecodable refresh: treat as present and let the server decide.
  if (!payload?.exp) return true;

  return payload.exp * 1000 > Date.now();
}

/** Cookie max-age helper from JWT exp (falls back to days). */
export function cookieExpiryFromToken(
  token: string | undefined | null,
  fallbackDays: number,
): Date {
  const payload = token ? decodeTokenPayload(token) : null;
  if (payload?.exp) {
    return new Date(payload.exp * 1000);
  }
  return new Date(Date.now() + fallbackDays * 24 * 60 * 60 * 1000);
}
