import { useCallback, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { AuthContext, type AuthContextValue } from "./authContext";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<number | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      const me = await authService.me();
      setIsAuthenticated(true);
      setUserId(me.userId);
    } catch {
      setIsAuthenticated(false);
      setUserId(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (password: string) => {
    const result = await authService.login(password);
    setIsAuthenticated(true);
    setUserId(result.userId);
  }, []);

  const logout = useCallback(async () => {
    const redirectUrl = await authService.logout();
    setIsAuthenticated(false);
    setUserId(null);
    if (redirectUrl) {
      // SSO: log out of Authelia too. Never resolve, so the caller does not navigate to /login first
      // (which would log straight back in through the still-open SSO session).
      window.location.assign(redirectUrl);
      await new Promise<never>(() => {});
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated,
      isLoading,
      userId,
      login,
      logout,
      refreshSession,
    }),
    [isAuthenticated, isLoading, userId, login, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
