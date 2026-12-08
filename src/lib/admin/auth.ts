// Access to /admin: HTTP Basic auth against ADMIN_USER / ADMIN_PASSWORD, set in Vercel.
// No database and no sessions: the browser keeps the credentials for the tab. When either
// variable is missing the admin does not exist (404). Edge-safe: no node:crypto.

export type AdminAuthResult = "disabled" | "ok" | "denied";

/** Compares two strings in time that depends only on their lengths. */
export function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export function checkAdminAuth(header: string | null, user: string | undefined, password: string | undefined): AdminAuthResult {
  // A short password is treated as not configured, so a placeholder never opens the admin.
  if (!user || !password || password.length < 12) return "disabled";
  if (!header?.startsWith("Basic ")) return "denied";
  let decoded = "";
  try {
    decoded = atob(header.slice(6).trim());
  } catch {
    return "denied";
  }
  const sep = decoded.indexOf(":");
  if (sep < 0) return "denied";
  const okUser = safeEqual(decoded.slice(0, sep), user);
  const okPass = safeEqual(decoded.slice(sep + 1), password);
  return okUser && okPass ? "ok" : "denied";
}
