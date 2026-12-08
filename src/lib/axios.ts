import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';
import { siteConfig } from '@/config/site';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const AUTH_NO_REFRESH_PATHS = new Set([
  '/accounts/login',
  '/accounts/refresh',
  '/accounts/logout',
]);

let inFlightRefresh: Promise<boolean> | null = null;

async function refreshSessionTokens(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (inFlightRefresh) return inFlightRefresh;

  inFlightRefresh = (async () => {
    try {
      const response = await axios.post(
        `${siteConfig.apiBaseUrl}/accounts/refresh`,
        {},
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        }
      );
      return response.status >= 200 && response.status < 300;
    } catch {
      return false;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

export const apiClient = axios.create({
  baseURL: siteConfig.apiBaseUrl,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  } else if (!config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const urlPath = originalRequest?.url ?? '';

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !AUTH_NO_REFRESH_PATHS.has(urlPath) &&
      typeof window !== 'undefined'
    ) {
      originalRequest._retry = true;
      const refreshed = await refreshSessionTokens();
      if (refreshed) {
        return apiClient(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

export function getApiErrorData(
  error: unknown
): { message?: string; detail?: string; errors?: Record<string, string[]> } | null {
  if (!axios.isAxiosError(error)) return null;
  const data = error.response?.data;
  if (data && typeof data === 'object') {
    return data as {
      message?: string;
      detail?: string;
      errors?: Record<string, string[]>;
    };
  }
  return null;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  const data = getApiErrorData(error);
  if (data?.message) return data.message;
  if (data?.detail) return data.detail;
  if (data?.errors && typeof data.errors === 'object') {
    const firstKey = Object.keys(data.errors)[0];
    const firstVal = firstKey ? data.errors[firstKey] : undefined;
    if (Array.isArray(firstVal) && firstVal[0]) {
      return `${firstKey}: ${firstVal[0]}`;
    }
  }
  if (axios.isAxiosError(error) && error.message) return error.message;
  return fallback;
}
