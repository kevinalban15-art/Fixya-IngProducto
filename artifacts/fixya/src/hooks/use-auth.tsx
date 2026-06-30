import { createContext, useContext, ReactNode, useCallback } from 'react';
import { useGetCurrentUser, getGetCurrentUserQueryKey } from '@workspace/api-client-react';
import type { User } from '@workspace/api-client-react';
import { setToken, getToken } from '@/lib/auth';
import { useQueryClient } from '@tanstack/react-query';

interface AuthContextType {
  user: User | null | undefined;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const token = getToken();

  const { data: user, isLoading: isUserLoading, error } = useGetCurrentUser({
    query: {
      enabled: !!token,
      retry: false,
    }
  });

  const login = useCallback((newToken: string) => {
    setToken(newToken);
    queryClient.invalidateQueries({ queryKey: getGetCurrentUserQueryKey() });
  }, [queryClient]);

  const logout = useCallback(() => {
    setToken(null);
    queryClient.setQueryData(getGetCurrentUserQueryKey(), null);
    queryClient.clear();
  }, [queryClient]);

  // If there's an error fetching the user (e.g. 401), we should clear the token
  if (error && token) {
    setToken(null);
  }

  const isLoading = isUserLoading && !!token;
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
