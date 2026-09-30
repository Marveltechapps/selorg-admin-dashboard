import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { directoryService } from "@/services/workforce";
import type { Badge } from "@/types/common";
import type { WorkerKind } from "@/types/workforce";

const key = (kind: WorkerKind) => ["workforce-directory", kind];
const detailKey = (kind: WorkerKind, id: string) => ["workforce-directory-detail", kind, id];

export function useDirectory(kind: WorkerKind) {
  return useQuery({
    queryKey: key(kind),
    queryFn: () => directoryService.list(kind),
    refetchInterval: kind === "picker" ? 20_000 : false,
  });
}

export function usePickerDetail(kind: WorkerKind, id: string | undefined) {
  return useQuery({
    queryKey: detailKey(kind, id ?? ""),
    queryFn: () => directoryService.getById(kind, id!),
    enabled: !!id,
  });
}

export function useSetPersonStatus(kind: WorkerKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, tab }: { id: string; status: Badge; tab: string }) =>
      directoryService.setStatus(kind, id, status, tab),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: key(kind) });
      queryClient.invalidateQueries({ queryKey: detailKey(kind, vars.id) });
    },
  });
}
