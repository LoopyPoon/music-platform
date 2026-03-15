import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

// Базовые URL для сервисов
const API_CONFIG = {
  AUTH_URL: import.meta.env.VITE_AUTH_URL || 'http://localhost:8081',
  CATALOG_URL: import.meta.env.VITE_CATALOG_URL || 'http://localhost:8082',
  STREAMING_URL: import.meta.env.VITE_STREAMING_URL || 'http://localhost:8083',
};

// Создаём инстансы для разных сервисов
export const authApi = axios.create({
  baseURL: API_CONFIG.AUTH_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const catalogApi = axios.create({
  baseURL: API_CONFIG.CATALOG_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const streamingApi = axios.create({
  baseURL: API_CONFIG.STREAMING_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Токены
const TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

export const getAccessToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const getRefreshToken = (): string | null => {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const setTokens = (accessToken: string, refreshToken: string): void => {
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const clearTokens = (): void => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

// Интерсептор для добавления токена
const addAuthHeader = (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
  const token = getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

// Интерсептор для обновления токена
const handleResponseError = async (error: AxiosError): Promise<any> => {
  const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
  
  // Если 401 и это не повторный запрос
  if (error.response?.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true;
    
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        // Пробуем обновить токен
        const response = await authApi.post('/api/auth/refresh', {
          refreshToken,
        });
        
        const { accessToken, refreshToken: newRefreshToken } = response.data;
        setTokens(accessToken, newRefreshToken);
        
        // Повторяем оригинальный запрос
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return axios(originalRequest);
      } catch (refreshError) {
        // Refresh не сработал — разлогиниваем
        clearTokens();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    } else {
      // Нет refresh токена — разлогиниваем
      clearTokens();
      window.location.href = '/login';
    }
  }
  
  return Promise.reject(error);
};

// Применяем интерсепторы к защищённым API
[catalogApi, streamingApi].forEach((api) => {
  api.interceptors.request.use(addAuthHeader);
  api.interceptors.response.use((response) => response, handleResponseError);
});

export default { authApi, catalogApi, streamingApi };
