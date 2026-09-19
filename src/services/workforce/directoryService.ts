import type { Badge } from "@/types/common";
import type { WorkforcePerson, WorkerKind } from "@/types/workforce";
import type { DocItem } from "@/types/approval";

export interface PickerDetail extends WorkforcePerson {
  faceImageUrl: string | null;
  faceVerificationStatus: string;
  documents: DocItem[];
}

export interface DirectoryService {
  list(kind: WorkerKind): Promise<WorkforcePerson[]>;
  getById(kind: WorkerKind, id: string): Promise<PickerDetail>;
  setStatus(kind: WorkerKind, id: string, status: Badge, tab: string): Promise<WorkforcePerson>;
}
