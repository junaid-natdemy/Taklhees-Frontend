import { useMutation } from '@tanstack/react-query';
import type { AdminLoginValues } from '@/schemas/auth.schema';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';

export const useAuth = () => {
  const { user, isAuthenticated, setUser, clearUser } = useAuthStore();

  const login = useMutation({
    mutationFn: (data: AdminLoginValues) => authService.login(data),
    onSuccess: (data) => {
      if (data?.user) {
        setUser(data.user);
      }
    },
  });

  const logout = useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      clearUser();
    },
  });

  return {
    user,
    isAuthenticated,
    setUser,
    clearUser,
    login,
    logout,
  };
};
