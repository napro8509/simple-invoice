import axios, { AxiosError, AxiosInstance } from 'axios';
import { AppConfig } from '@app/configs';
import { api } from '@app/constants';
import type { AuthSession, TokenResponse } from '@app/types';
import { loadSession, saveSession, clearSession } from './secureStorage';

let currentSession: AuthSession | null = null;
let onSessionExpired: (() => void) | null = null;
let refreshPromise: Promise<string | null> | null = null;

export const setSession = (session: AuthSession | null) => {
  currentSession = session;
};

export const getSession = () => currentSession;

export const registerSessionExpiredHandler = (handler: () => void) => {
  onSessionExpired = handler;
};

export const authClient: AxiosInstance = axios.create({
  baseURL: AppConfig.authBaseUrl,
  timeout: 30000,
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
});

export const apiClient: AxiosInstance = axios.create({
  baseURL: AppConfig.apiBaseUrl,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(config => {
  if (currentSession?.accessToken) {
    config.headers.Authorization = `Bearer ${currentSession.accessToken}`;
  }
  if (currentSession?.orgToken) {
    config.headers['org-token'] = currentSession.orgToken;
  }
  return config;
});

const refreshAccessToken = async (): Promise<string | null> => {
  if (!currentSession?.refreshToken) {
    return null;
  }
  if (!refreshPromise) {
    const body = new URLSearchParams({
      client_id: AppConfig.clientId,
      client_secret: AppConfig.clientSecret,
      grant_type: 'refresh_token',
      refresh_token: currentSession.refreshToken,
    }).toString();

    refreshPromise = authClient
      .post<TokenResponse>(api.TOKEN, body)
      .then(async res => {
        if (!currentSession) {
          return null;
        }
        currentSession = {
          ...currentSession,
          accessToken: res.data.access_token,
          refreshToken: res.data.refresh_token ?? currentSession.refreshToken,
        };
        await saveSession(currentSession);
        return currentSession.accessToken;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

apiClient.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    // if (__DEV__) {
    //   console.log(
    //     '[api-error]',
    //     error.config?.method,
    //     error.config?.url,
    //     error.response?.status,
    //     JSON.stringify(error.response?.data),
    //   );
    // }
    const original = error.config as (typeof error.config & { _retry?: boolean }) | undefined;

    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(original);
      }
      currentSession = null;
      await clearSession();
      onSessionExpired?.();
    }
    return Promise.reject(error);
  },
);

export const bootstrapSession = async (): Promise<AuthSession | null> => {
  const session = await loadSession();
  currentSession = session;
  return session;
};

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as any;
    const apiMessage =
      data?.error_description ??
      data?.message ??
      data?.errors?.[0]?.message ??
      data?.error;
    if (typeof apiMessage === 'string' && apiMessage.length > 0) {
      return apiMessage;
    }
    if (error.response?.status === 401) {
      return 'Invalid credentials. Please try again.';
    }
    if (!error.response) {
      return 'Network error. Please check your connection.';
    }
    return `Request failed (${error.response.status}).`;
  }
  return 'Something went wrong. Please try again.';
};
