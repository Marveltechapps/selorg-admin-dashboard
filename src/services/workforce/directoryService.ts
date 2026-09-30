import type { Badge } from "@/types/common";
import type { WorkforcePerson, WorkerKind } from "@/types/workforce";
import type { DocItem } from "@/types/approval";

export interface RiderTrackPoint {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  speed?: number | null;
  recordedAt?: string | null;
  orderId?: string | null;
}

export interface RiderOrderRecord {
  id: string;
  orderNumber: string;
  status: string;
  riderStage: string;
  customerName: string;
  address: string;
  total: string;
  distanceKm?: number | null;
  createdAt?: string | null;
  acceptedAt?: string | null;
  pickedUpAt?: string | null;
  deliveredAt?: string | null;
  cancelledAt?: string | null;
}

export interface RiderSessionRecord {
  id: string;
  punchIn?: string | null;
  punchOut?: string | null;
  status: string;
  minutes: number;
  ordersCompleted: number;
}

export interface PickerDetail extends WorkforcePerson {
  faceImageUrl: string | null;
  faceVerificationStatus: string;
  documents: DocItem[];
  tracking?: RiderTrackPoint[];
  orders?: RiderOrderRecord[];
  sessions?: RiderSessionRecord[];
}

export interface DirectoryService {
  list(kind: WorkerKind): Promise<WorkforcePerson[]>;
  getById(kind: WorkerKind, id: string): Promise<PickerDetail>;
  setStatus(kind: WorkerKind, id: string, status: Badge, tab: string): Promise<WorkforcePerson>;
}
