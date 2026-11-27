'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import {
  api,
  REFRESH_STORAGE_KEY,
  TENANT_SLUG_STORAGE_KEY,
  TOKEN_STORAGE_KEY,
} from '@/lib/api';
import type { ApiResponse, AuthSession, LoginResponse } from '@/types/auth';

interface GoogleAuthOptions {
  organizationName?: string;
  organizationSlug?: string;
  planSlug?: string;
}

interface AuthContextValue {
  session: AuthSession | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<LoginResponse>;
  loginWithGoogle: (credential: string, options?: GoogleAuthOptions) => Promise<LoginResponse>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  hasFeature: (featureKey: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
const SESSION_CACHE_KEY = 'saas_session_cache';

function readCachedSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_CACHE_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

function writeCachedSession(data: AuthSession | null) {
  if (typeof window === 'undefined') return;
  try {
    if (data) {
      localStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(data));
    } else {
      localStorage.removeItem(SESSION_CACHE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistSession = useCallback((payload: LoginResponse) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, payload.accessToken);
    localStorage.setItem(REFRESH_STORAGE_KEY, payload.refreshToken);
    if (payload.tenant?.slug) {
      localStorage.setItem(TENANT_SLUG_STORAGE_KEY, payload.tenant.slug);
    } else {
      localStorage.removeItem(TENANT_SLUG_STORAGE_KEY);
    }

    const nextSession: AuthSession = {
      user: payload.user,
      tenant: payload.tenant,
      enabledFeatures: payload.enabledFeatures,
    };
    writeCachedSession(nextSession);
    setSession(nextSession);
  }, []);

  const refreshSession = useCallback(async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_STORAGE_KEY) : null;
    if (!token) {
      writeCachedSession(null);
      setSession(null);
      setIsLoading(false);
      return;
    }

    // Instant stale-while-revalidate hydration for 0ms perceived load
    const cached = readCachedSession();
    if (cached) {
      setSession(cached);
      setIsLoading(false);
    }

    try {
      const { data } = await api.get<ApiResponse<AuthSession>>('/auth/me');
      writeCachedSession(data.data);
      setSession(data.data);
      if (data.data.tenant?.slug) {
        localStorage.setItem(TENANT_SLUG_STORAGE_KEY, data.data.tenant.slug);
      } else {
        localStorage.removeItem(TENANT_SLUG_STORAGE_KEY);
      }
    } catch {
      writeCachedSession(null);
      setSession(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', {
        email,
        password,
      });
      persistSession(data.data);
      return data.data;
    },
    [persistSession]
  );

  const loginWithGoogle = useCallback(
    async (credential: string, options?: GoogleAuthOptions) => {
      const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/google', {
        credential,
        ...(options?.organizationName ? { organizationName: options.organizationName } : {}),
        ...(options?.organizationSlug ? { organizationSlug: options.organizationSlug } : {}),
        ...(options?.planSlug ? { planSlug: options.planSlug } : {}),
      });
      persistSession(data.data);
      return data.data;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem(REFRESH_STORAGE_KEY);
    if (refreshToken) {
      await api.post('/auth/logout', { refreshToken }).catch(() => undefined);
    }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(REFRESH_STORAGE_KEY);
    localStorage.removeItem(TENANT_SLUG_STORAGE_KEY);
    writeCachedSession(null);
    setSession(null);
  }, []);

  const hasFeature = useCallback(
    (featureKey: string) => {
      if (!session) return false;
      if (session.user.role === 'SUPER_ADMIN') return true;
      return session.enabledFeatures.includes(featureKey);
    },
    [session]
  );

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthContext.Provider
        value={{
          session,
          isLoading,
          login,
          loginWithGoogle,
          logout,
          refreshSession,
          hasFeature,
        }}
      >
        {children}
      </AuthContext.Provider>
    </GoogleOAuthProvider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
