import { apiUrl } from "../api";
import type { AuthLoginResponse, AuthMeResponse, PublicMovie } from "../types/auth";

async function parseError(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string };
    return body.error ?? fallback;
  } catch {
    return fallback;
  }
}

export const authService = {
  async login(password: string): Promise<AuthLoginResponse> {
    const response = await fetch(apiUrl("/api/auth/login"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      throw new Error(await parseError(response, "Login failed"));
    }

    return (await response.json()) as AuthLoginResponse;
  },

  async mode(): Promise<"password" | "sso"> {
    const response = await fetch(apiUrl("/api/auth/mode"), { credentials: "include" });
    if (!response.ok) {
      return "password";
    }
    const body = (await response.json()) as { mode?: string };
    return body.mode === "sso" ? "sso" : "password";
  },

  // Returns the SSO logout URL to follow, if any.
  async logout(): Promise<string | null> {
    const response = await fetch(apiUrl("/api/auth/logout"), {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(await parseError(response, "Logout failed"));
    }

    const body = (await response.json().catch(() => ({}))) as { redirectUrl?: string };
    return typeof body.redirectUrl === "string" ? body.redirectUrl : null;
  },

  async me(): Promise<AuthMeResponse> {
    const response = await fetch(apiUrl("/api/auth/me"), {
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(await parseError(response, "Not authenticated"));
    }

    return (await response.json()) as AuthMeResponse;
  },

  async getPublicRanking(): Promise<PublicMovie[]> {
    const response = await fetch(apiUrl("/api/public/ranking"));

    if (!response.ok) {
      throw new Error(await parseError(response, "Failed to fetch ranking"));
    }

    const body = (await response.json()) as { movies?: PublicMovie[] };
    return body.movies ?? [];
  },
};
