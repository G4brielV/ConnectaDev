import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { User, LoginCredentials, RegisterCredentials } from './types';
import { tokenStorage } from '@/shared/lib/storage/tokenStorage';
import { getCurrentSessionUser, loginRequest, registerRequest, logoutRequest, recoveryPasswordRequest, resetPasswordRequest } from '@/features/auth/api/authService';
import { registerSessionExpiredCallback } from '@/shared/api/apiClient';
import { configureAuthToken } from '@/shared/lib/authSession';
import { userStorage } from '@/shared/lib/storage/userStorage';

interface AuthContextData {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  recoveryPassword: (email:string) => Promise<string>
  resetPassword: (token:string,newPassword:string) => Promise<string>
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // TT-51: Restaurar sessão salva do Secure Storage ao inicializar
  useEffect(() => {
    async function loadStoredSession() {
      try {
        const storedToken = await tokenStorage.getAccessToken();
        if (storedToken) {
          setToken(storedToken);
          configureAuthToken(storedToken);
          const cachedUser = await userStorage.getUser();
          if (cachedUser) setUser(cachedUser);

          const sessionUser = await getCurrentSessionUser();
          if (sessionUser) {
            setUser(sessionUser);
            await userStorage.setUser(sessionUser);
          }
        }
      } catch {
        // Falha ao recuperar token
      } finally {
        setIsLoading(false);
      }
    }

    loadStoredSession();
  }, []);

  // TT-55: Registrar interceptor de expiração de sessão
  useEffect(() => {
    const unregister = registerSessionExpiredCallback(() => {
      configureAuthToken(null);
      setToken(null);
      setUser(null);
      void userStorage.clearUser();
    });

    return () => {
      unregister();
    };
  }, []);

  // TT-51 & TT-53: Atualizar estado global de autenticação e salvar tokens após login
  const login = async (credentials: LoginCredentials): Promise<void> => {
    const response = await loginRequest(credentials);
    const activeToken = response.accessToken || response.token;
    await tokenStorage.setAccessToken(activeToken);
    configureAuthToken(activeToken);
    if (response.refreshToken) {
      await tokenStorage.setRefreshToken(response.refreshToken);
    }
    await userStorage.setUser(response.user);
    setToken(activeToken);
    setUser(response.user);
  };

  // Cadastro de novo usuário (sem autenticação automática imediata)
  const register = async (credentials: RegisterCredentials): Promise<void> => {
    await registerRequest(credentials);
  };

  // Cenário 1: Logout com revogação no backend, limpeza total do Secure Storage e reset de estado
  const logout = async (): Promise<void> => {
    try {
      await logoutRequest();
    } catch {
      // Falha de rede ou backend não deve impedir a limpeza local
    } finally {
      await tokenStorage.clearTokens();
      await userStorage.clearUser();
      configureAuthToken(null);
      setToken(null);
      setUser(null);
    }
  };

  const recoveryPassword = async (email: string): Promise<string> => {
    return await recoveryPasswordRequest(email);
  };
  const resetPassword = async (token: string,newPassword:String): Promise<string> => {
    return await resetPasswordRequest(token,newPassword);
  };

  const contextValue = useMemo<AuthContextData>(
    () => ({
      user,
      token,
      isAuthenticated: !!token,
      isLoading,
      login,
      register,
      logout,
      recoveryPassword,
      resetPassword
    }),
    [user, token, isLoading]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextData {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
}
