import { api } from "@/lib/apiClient";
import type { WorkforcePerson, WorkerKind } from "@/types/workforce";
import type { Badge } from "@/types/common";
import type { DirectoryService } from "./directoryService";

function pathForKind(kind: WorkerKind): string {
  return kind === "rider" ? "/api/v1/admin/riders" : "/api/v1/admin/picker/pickers";
}

export const realDirectoryService: DirectoryService = {
  async list(kind: WorkerKind): Promise<WorkforcePerson[]> {
    const res = await api.get<{ list?: WorkforcePerson[] } | WorkforcePerson[]>(pathForKind(kind));
    if (Array.isArray(res)) return res;
    return (res as { list?: WorkforcePerson[] }).list ?? [];
  },

  async setStatus(kind: WorkerKind, id: string, status: Badge, _tab: string): Promise<WorkforcePerson> {
    return api.patch<WorkforcePerson>(`${pathForKind(kind)}/${id}/status`, { status });
  },
};
