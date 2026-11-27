import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useMemo } from 'react';
import { getCurrentUser, logoutUser } from '@/lib/server-fns';

export const authQuery = queryOptions({
  queryKey: ['auth', 'me'],
  queryFn: async () => ({ user: await getCurrentUser(), error: null }),
  staleTime: 30_000,
  retry: false,
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery(authQuery);
  const value = useMemo(() => ({
    user: data?.user ?? null,
    isAuthenticated: !!data?.user,
    isLoadingAuth: isPending,
    authError: error ? { type: 'unknown', message: error.message ?? 'Не удалось проверить вход' } : null,
    refresh: () => queryClient.fetchQuery({ ...authQuery, staleTime: 0 }),
    logout: async (redirectTo = '/') => {
      await logoutUser().catch(() => {});
      queryClient.setQueryData(authQuery.queryKey, { user: null, error: null });
      window.location.href = redirectTo;
    },
    navigateToLogin: () => { window.location.href = `/login?returnTo=${encodeURIComponent(window.location.pathname)}`; },
  }), [data, error, isPending, queryClient]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within <AuthProvider>');
  return context;
}
