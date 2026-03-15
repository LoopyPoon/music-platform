import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { authService, tokenStorage, type User } from '../api/auth.api';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  roles: string[];
  isAdmin: boolean;
  login: () => Promise<void>;
  handleCallback: (code: string, state: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
  user: null,
  roles: [],
  isAdmin: false,
  login: async () => {},
  handleCallback: async () => {},
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

// Извлечь роли из access_token
function getRolesFromToken(): string[] {
  const token = tokenStorage.getAccessToken();
  if (!token) return [];
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.roles || [];
  } catch {
    return [];
  }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(tokenStorage.getUser());
  const [isLoading, setIsLoading] = useState(true);
  const [roles, setRoles] = useState<string[]>([]);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isAuthenticated = !!user && !tokenStorage.isTokenExpired();
  const isAdmin = roles.includes('ROLE_ADMIN');

  // ==================== TOKEN REFRESH ====================

  const scheduleTokenRefresh = useCallback(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }

    const expiresAt = tokenStorage.getExpiresAt();
    if (!expiresAt) return;

    const refreshIn = expiresAt - Date.now() - 5 * 60 * 1000;

    if (refreshIn <= 0) {
      authService.refreshAccessToken().then(tokens => {
        if (tokens) {
          setRoles(getRolesFromToken());
          scheduleTokenRefresh();
        }
      });
      return;
    }

    refreshTimerRef.current = setTimeout(async () => {
      const tokens = await authService.refreshAccessToken();
      if (tokens) {
        setRoles(getRolesFromToken());
        scheduleTokenRefresh();
      }
    }, refreshIn);
  }, []);

  // ==================== INIT ====================

  useEffect(() => {
    const token = tokenStorage.getAccessToken();
    const savedUser = tokenStorage.getUser();

    if (token && savedUser && !tokenStorage.isTokenExpired()) {
      setUser(savedUser);
      setRoles(getRolesFromToken());
      scheduleTokenRefresh();
    } else if (token && savedUser && tokenStorage.isTokenExpired()) {
      authService.refreshAccessToken().then(tokens => {
        if (tokens) {
          setUser(tokenStorage.getUser());
          setRoles(getRolesFromToken());
          scheduleTokenRefresh();
        } else {
          setUser(null);
          setRoles([]);
        }
      });
    } else {
      setUser(null);
      setRoles([]);
    }

    setIsLoading(false);

    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, [scheduleTokenRefresh]);

  // ==================== STORAGE EVENTS ====================

  useEffect(() => {
    const handleStorage = () => {
      const savedUser = tokenStorage.getUser();
      setUser(savedUser);
      setRoles(getRolesFromToken());
      if (savedUser) scheduleTokenRefresh();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('auth-changed', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('auth-changed', handleStorage);
    };
  }, [scheduleTokenRefresh]);

  // ==================== AUTH METHODS ====================

  const login = async () => {
    await authService.login();
  };

  const handleCallback = async (code: string, state: string) => {
    const newUser = await authService.handleCallback(code, state);
    setUser(newUser);
    setRoles(getRolesFromToken());
    scheduleTokenRefresh();

    // Уведомляем другие компоненты
    window.dispatchEvent(new Event('auth-changed'));
  };

  const logout = () => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    setUser(null);
    setRoles([]);
    authService.logout();
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      isLoading,
      user,
      roles,
      isAdmin,
      login,
      handleCallback,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
