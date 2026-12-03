// SSO Authelia (auth.rivierenathan.fr). In "sso" auth mode, the admin logs in through GET /api/auth/sso:
// nginx asks Authelia first (only that path requires a login, everything else stays public) and forwards
// the logged-in user in the Remote-User header, always overwriting any client-supplied value. The API is
// only reachable through nginx (published on 127.0.0.1 only), so the header can be trusted there; the app
// then opens its usual cookie session. No valid header = refused (fail closed).

export type AuthMode = "password" | "sso";

export const SSO_HEADER = "remote-user";
const DEFAULT_SSO_LOGOUT_URL = "https://auth.rivierenathan.fr/logout";

export function authMode(): AuthMode {
  return process.env.AUTH_MODE === "sso" ? "sso" : "password";
}

export function ssoLogoutUrl(): string {
  return process.env.SSO_LOGOUT_URL || DEFAULT_SSO_LOGOUT_URL;
}

/** Allowed SSO user, or null. Empty SSO_ALLOWED_USERS accepts any user Authelia let through. */
export function ssoUser(remoteUser: string | undefined): string | null {
  const user = remoteUser?.trim();
  if (!user) {
    return null;
  }
  const allowed = (process.env.SSO_ALLOWED_USERS ?? "")
    .split(",")
    .map((u) => u.trim())
    .filter(Boolean);
  if (allowed.length > 0 && !allowed.includes(user)) {
    return null;
  }
  return user;
}
