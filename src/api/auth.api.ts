import { oauthConfig } from '../config/oauth.config';
import { generatePKCE, generateState } from '../utils/pkce';

// Storage keys
const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  ID_TOKEN: 'id_token',
  EXPIRES_AT: 'expires_at', // Добавлено!
  CODE_VERIFIER: 'code_verifier',
  STATE: 'oauth_state',
  USER: 'user',
};

export interface User {
  sub: string;
  name?: string;
  email?: string;
  preferred_username?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  id_token?: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

// ==================== TOKEN STORAGE ====================

export const tokenStorage = {
  getAccessToken: (): string | null => localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
  getRefreshToken: (): string | null => localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN),
  getIdToken: (): string | null => localStorage.getItem(STORAGE_KEYS.ID_TOKEN),
  getUser: (): User | null => {
    const user = localStorage.getItem(STORAGE_KEYS.USER);
    return user ? JSON.parse(user) : null;
  },
  
  setTokens: (tokens: TokenResponse): void => {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.access_token);
    if (tokens.refresh_token) {
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh_token);
    }
    if (tokens.id_token) {
      localStorage.setItem(STORAGE_KEYS.ID_TOKEN, tokens.id_token);
    }
    // ВАЖНО: Сохраняем время истечения токена!
    if (tokens.expires_in) {
      const expiresAt = Date.now() + tokens.expires_in * 1000;
      localStorage.setItem(STORAGE_KEYS.EXPIRES_AT, String(expiresAt));
      console.log('Token expires at:', new Date(expiresAt).toLocaleString());
    }
  },
  
  setUser: (user: User): void => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },
  
  clear: (): void => {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  },

  // Проверка истечения токена
  isTokenExpired(): boolean {
    const expiresAt = localStorage.getItem(STORAGE_KEYS.EXPIRES_AT);
    if (!expiresAt) {
      // Если нет информации о времени истечения - пробуем проверить сам токен
      const token = this.getAccessToken();
      if (!token) return true;
      
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp) {
          const expMs = payload.exp * 1000;
          // За 60 секунд до истечения считаем просроченным
          return Date.now() > expMs - 60 * 1000;
        }
      } catch {
        return true;
      }
      return false;
    }
    
    // За 60 секунд до истечения считаем просроченным
    return Date.now() > parseInt(expiresAt) - 60 * 1000;
  },
  
  // Проверка нужен ли refresh (за 5 минут до истечения)
  shouldRefreshToken(): boolean {
    const expiresAt = localStorage.getItem(STORAGE_KEYS.EXPIRES_AT);
    if (!expiresAt) return false;
    
    // За 5 минут до истечения начинаем обновлять
    return Date.now() > parseInt(expiresAt) - 5 * 60 * 1000;
  },

  getExpiresAt(): number | null {
    const expiresAt = localStorage.getItem(STORAGE_KEYS.EXPIRES_AT);
    return expiresAt ? parseInt(expiresAt) : null;
  }
};

// ==================== PKCE STORAGE ====================

const pkceStorage = {
  setCodeVerifier: (verifier: string): void => {
    localStorage.setItem(STORAGE_KEYS.CODE_VERIFIER, verifier);
  },
  getCodeVerifier: (): string | null => {
    return localStorage.getItem(STORAGE_KEYS.CODE_VERIFIER);
  },
  setState: (state: string): void => {
    localStorage.setItem(STORAGE_KEYS.STATE, state);
  },
  getState: (): string | null => {
    return localStorage.getItem(STORAGE_KEYS.STATE);
  },
  clear: (): void => {
    localStorage.removeItem(STORAGE_KEYS.CODE_VERIFIER);
    localStorage.removeItem(STORAGE_KEYS.STATE);
  },
};


// ==================== AUTH SERVICE ====================

export const authService = {
  async login(): Promise<void> {
    const { codeVerifier, codeChallenge } = await generatePKCE();
    const state = generateState();
    
    pkceStorage.setCodeVerifier(codeVerifier);
    pkceStorage.setState(state);
    
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: oauthConfig.clientId,
      redirect_uri: oauthConfig.redirectUri,
      scope: oauthConfig.scopes.join(' '),
      state: state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });
    
    window.location.href = `${oauthConfig.authorizationUrl}?${params.toString()}`;
  },
  
  async handleCallback(code: string, state: string): Promise<User> {
    const savedState = pkceStorage.getState();
    if (state !== savedState) {
      throw new Error('Invalid state parameter');
    }
    
    const codeVerifier = pkceStorage.getCodeVerifier();
    if (!codeVerifier) {
      throw new Error('Code verifier not found');
    }
    
    const tokens = await this.exchangeCodeForTokens(code, codeVerifier);
    tokenStorage.setTokens(tokens);
    pkceStorage.clear();
    
    let user: User;
    if (tokens.id_token) {
      user = this.parseJwt(tokens.id_token);
    } else {
      try {
        user = this.parseJwt(tokens.access_token);
      } catch {
        user = { sub: 'user', name: 'User' };
      }
    }
    
    tokenStorage.setUser(user);
    return user;
  },
  
  parseJwt(token: string): User {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid JWT format');
    }
    
    const payload = parts[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    
    const decoded = JSON.parse(jsonPayload);
    
    return {
      sub: decoded.sub,
      name: decoded.name || decoded.preferred_username || decoded.email || decoded.sub,
      email: decoded.email,
      preferred_username: decoded.preferred_username,
    };
  },
  
  async exchangeCodeForTokens(code: string, codeVerifier: string): Promise<TokenResponse> {
    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: oauthConfig.clientId,
      redirect_uri: oauthConfig.redirectUri,
      code: code,
      code_verifier: codeVerifier,
    });

    const response = await fetch(oauthConfig.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Token exchange failed: ${response.status} - ${errorText}`);
    }

    return response.json();
  },
  
  async refreshAccessToken(): Promise<TokenResponse | null> {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) {
      console.log('No refresh token available');
      return null;
    }
    
    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: oauthConfig.clientId,
      refresh_token: refreshToken,
    });
    
    try {
      console.log('Attempting to refresh token...');
      
      const response = await fetch(oauthConfig.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Refresh failed:', errorText);
        throw new Error('Refresh failed');
      }
      
      const tokens: TokenResponse = await response.json();
      tokenStorage.setTokens(tokens);
      
      console.log('Token refreshed successfully!');
      
      if (tokens.id_token) {
        const user = this.parseJwt(tokens.id_token);
        tokenStorage.setUser(user);
      }
      
      return tokens;
    } catch (error) {
      console.error('Token refresh failed:', error);
      // НЕ очищаем токены сразу - пусть пользователь продолжит пока access_token валиден
      return null;
    }
  },
  
    /**
   * OIDC RP-Initiated Logout
   * 
   * Flow:
   * 1. Сохраняем id_token перед очисткой
   * 2. Очищаем localStorage
   * 3. Redirect → Auth Server /connect/logout
   *    - id_token_hint: идентифицирует пользователя
   *    - client_id: идентифицирует клиента
   *    - post_logout_redirect_uri: куда вернуть (ДОЛЖЕН совпадать с зарегистрированным)
   * 4. Auth Server инвалидирует сессию + cookies
   * 5. Redirect → http://localhost:5173/
   */
  logout(): void {
    const idToken = tokenStorage.getIdToken();
    
    // Очищаем ВСЕ локальные данные
    tokenStorage.clear();

    // ОБЯЗАТЕЛЬНО redirect на Auth Server чтобы убить сессию
    const params = new URLSearchParams();
    if (idToken) {
      params.append('id_token_hint', idToken);
    }
    params.append('client_id', oauthConfig.clientId);
    params.append('post_logout_redirect_uri', oauthConfig.postLogoutRedirectUri);

    const logoutUrl = `${oauthConfig.logoutUrl}?${params.toString()}`;
    console.log('Logout →', logoutUrl);

    window.location.href = logoutUrl;
  },


  
  isAuthenticated(): boolean {
    const token = tokenStorage.getAccessToken();
    if (!token) return false;
    
    // Проверяем не истёк ли токен
    return !tokenStorage.isTokenExpired();
  },
  
  getCurrentUser(): User | null {
    return tokenStorage.getUser();
  },

    /**
   * Регистрация нового пользователя через Auth Server
   */
  async register(username: string, email: string, password: string): Promise<void> {
    const response = await fetch('http://localhost:8081/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    });

    if (!response.ok) {
      const body = await response.json();
      // Собираем ошибки валидации в одну строку
      if (body.details) {
        const messages = Object.values(body.details).join('. ');
        throw new Error(messages);
      }
      throw new Error(body.error || 'Ошибка регистрации');
    }
  },

};

export default authService;
