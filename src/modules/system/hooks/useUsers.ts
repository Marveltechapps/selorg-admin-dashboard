import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usersService } from "@/services/system";

const KEY = ["system-users"];

export function useSystemUsers() {
  return useQuery({ queryKey: KEY, queryFn: () => usersService.list() });
}

export function useSetUserActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => usersService.setActive(id, active),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
