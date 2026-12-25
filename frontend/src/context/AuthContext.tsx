"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { ApiError, getErrorMessage } from "@/services/api-client";
import { authService } from "@/services/auth-service";
import type { RegistrationInput, User } from "@/types/auth";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  register: (input: RegistrationInput) => Promise<User>;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void authService.currentUser().then(
      (profile) => {
        if (!active) return;
        setUser(profile);
        setStatus("authenticated");
      },
      (loadError: unknown) => {
        if (!active) return;
        if (!(loadError instanceof ApiError && loadError.status === 401)) {
          setError(getErrorMessage(loadError));
        }
        setUser(null);
        setStatus("unauthenticated");
      },
    );

    return () => {
      active = false;
    };
  }, []);

  const completeLogin = useCallback(async (login: () => Promise<void>) => {
    setError(null);
    try {
      await login();
      const profile = await authService.currentUser();
      setUser(profile);
      setStatus("authenticated");
    } catch (loginError) {
      setError(getErrorMessage(loginError));
      throw loginError;
    }
  }, []);

  const register = useCallback(async (input: RegistrationInput) => {
    setError(null);
    try {
      return await authService.register(input);
    } catch (registerError) {
      setError(getErrorMessage(registerError));
      throw registerError;
    }
  }, []);

  const login = useCallback(
    (email: string, password: string) =>
      completeLogin(() => authService.login(email, password)),
    [completeLogin],
  );

  const loginWithGoogle = useCallback(
    (idToken: string) =>
      completeLogin(() => authService.loginWithGoogle(idToken)),
    [completeLogin],
  );

  const logout = useCallback(async () => {
    setError(null);
    try {
      await authService.logout();
      setUser(null);
      setStatus("unauthenticated");
    } catch (logoutError) {
      setError(getErrorMessage(logoutError));
      throw logoutError;
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);
  const value = useMemo(
    () => ({
      user,
      status,
      error,
      register,
      login,
      loginWithGoogle,
      logout,
      clearError,
    }),
    [user, status, error, register, login, loginWithGoogle, logout, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
