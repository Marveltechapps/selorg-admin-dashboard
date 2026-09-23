import type { Badge } from "@/types/common";

export type WorkerKind = "rider" | "picker";

export interface ApprovalApplication {
  id: string;
  applicant: string;
  applied: string;
  /** Raw ISO date preserved for sorting — not displayed directly. */
  appliedAt?: string;
  /** Zone for riders, preferred dark store for pickers. */
  location: string;
  /** KYC for riders, identity verification for pickers. */
  verification: string;
  /** Vehicle check for riders, shift preference for pickers. */
  detail: string;
  reviewer: string;
  status: Badge;
  notes: string[];
}

export interface DocItem {
  _id: string;
  type: string;
  side?: "front" | "back";
  url?: string;
  fileName?: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string | null;
  createdAt: string;
}

export interface PickerVerificationData {
  documents: DocItem[];
  faceImageUrl: string | null;
  faceVerificationStatus: string;
  vehicleCheckStatus?: string;
  docsRequiredItems?: string[];
  docsRequiredMessage?: string;
}

export interface ReviewerOption {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface ActionLogEntry {
  id: string;
  action: string;
  details: Record<string, unknown>;
  createdAt: string;
}
