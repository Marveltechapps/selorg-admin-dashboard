import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import { useSessionStore } from "@/store/sessionStore";

export interface ProfileInput {
  name: string;
  phone: string;
}

export interface PasswordInput {
  currentPassword: string;
  newPassword: string;
}

export const accountApi = {
  updateProfile: (input: ProfileInput) =>
    api.patch<{ name: string; phone: string }>("/api/v1/admin/auth/profile", input),
  changePassword: (input: PasswordInput) => api.post<null>("/api/v1/admin/auth/change-password", input),
};

export function useUpdateProfile() {
  const refresh = useSessionStore((s) => s.refresh);
  return useMutation({
    mutationFn: accountApi.updateProfile,
    onSuccess: () => refresh(),
  });
}

export function useChangePassword() {
  return useMutation({ mutationFn: accountApi.changePassword });
}
