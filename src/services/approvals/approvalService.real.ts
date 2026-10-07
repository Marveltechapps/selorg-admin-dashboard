import { api } from "@/lib/apiClient";
import type { ApprovalApplication, WorkerKind, PickerVerificationData, ReviewerOption, ActionLogEntry } from "@/types/approval";
import type { ApprovalService, ApprovalDecision } from "./approvalService";
import type { Tone } from "@/types/common";

function statusBadge(raw: string): { label: string; tone: Tone } {
  const s = (raw ?? "").toLowerCase().replace(/[\s-]+/g, "_");
  switch (s) {
    case "under_review":
    case "under review":         return { label: "Under review",        tone: "amber" };
    case "vehicle_check":
    case "vehicle check":        return { label: "Vehicle check",        tone: "amber" };
    case "docs_required":
    case "documents_required":   return { label: "Documents required",   tone: "red" };
    case "sla_breached":
    case "sla breached":         return { label: "SLA breached",         tone: "red" };
    case "unassigned":           return { label: "Unassigned",           tone: "grey" };
    case "store_full":
    case "store full":           return { label: "Store full",           tone: "amber" };
    case "approved":
    case "active":               return { label: "Approved",             tone: "green" };
    case "rejected":             return { label: "Rejected",             tone: "grey" };
    default:                     return { label: raw ?? "Unknown",        tone: "grey" };
  }
}

function ageLabel(createdAt: string | undefined): string {
  if (!createdAt) return "—";
  const diff = Date.now() - new Date(createdAt).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `Today ${new Date(createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return "Today";
  if (hrs < 48) return "Yesterday";
  return `${Math.floor(hrs / 24)} days ago`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalise(raw: any, kind: WorkerKind): ApprovalApplication {
  const statusRaw = raw.status ?? raw.approvalStatus ?? "";
  const status = typeof statusRaw === "object" && statusRaw !== null && "label" in statusRaw
    ? statusRaw
    : statusBadge(String(statusRaw));

  const rawDate: string | undefined =
    raw.createdAt ?? raw.appliedAt ?? raw.registeredAt ?? raw.submittedAt ?? raw.applied ?? undefined;

  return {
    id:           String(raw._id ?? raw.id ?? ""),
    applicant:    raw.name ?? raw.fullName ?? raw.applicant ?? "Unknown",
    applied:      ageLabel(rawDate),
    appliedAt:    rawDate,
    location:     kind === "rider"
                    ? (raw.zone ?? raw.zoneId ?? raw.location ?? "—")
                    : (raw.preferredStore ?? raw.darkstoreId ?? raw.location ?? "—"),
    verification: raw.kycStatus ?? raw.identityStatus ?? raw.verification ?? "Pending",
    detail:       kind === "rider"
                    ? (raw.vehicleStatus ?? raw.vehicleCheck ?? raw.detail ?? "Pending")
                    : (raw.shiftPreference ?? raw.preferredShift ?? raw.detail ?? "—"),
    reviewer:     raw.reviewedBy ?? raw.assignedReviewer ?? raw.reviewer ?? "—",
    status,
    notes:        Array.isArray(raw.notes) ? raw.notes : [],
  };
}

function pickerBase(id?: string): string {
  return id ? `/api/v1/admin/picker/pickers/${id}` : "/api/v1/admin/picker/pickers";
}

export const realApprovalService: ApprovalService = {
  async list(kind: WorkerKind): Promise<ApprovalApplication[]> {
    const url = kind === "rider" ? "/api/v1/admin/rider-applications" : "/api/v1/admin/picker/approvals";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = await api.get<any>(url);
    const rows: unknown[] = Array.isArray(res)
      ? res
      : ((res as { data?: unknown[]; list?: unknown[]; riders?: unknown[]; pickers?: unknown[] })?.data
          ?? (res as { list?: unknown[] })?.list
          ?? (res as { riders?: unknown[] })?.riders
          ?? (res as { pickers?: unknown[] })?.pickers
          ?? []);
    rows.sort((a, b) => {
      const r = (x: unknown) => {
        const o = x as Record<string, string>;
        return new Date(o.createdAt ?? o.appliedAt ?? o.registeredAt ?? o.submittedAt ?? 0).getTime();
      };
      return r(b) - r(a);
    });
    return rows.map((r) => normalise(r, kind));
  },

  async decide(kind: WorkerKind, id: string, decision: ApprovalDecision, note: string): Promise<ApprovalApplication> {
    const optionalNote = note.trim() || undefined;
    if (kind === "rider") {
      const base = `/api/v1/admin/rider-applications/${id}`;
      if (decision === "Approve") return api.post<ApprovalApplication>(`${base}/approve`, { note: optionalNote });
      if (decision === "Reject") return api.post<ApprovalApplication>(`${base}/reject`, { reason: note.trim() });
      return api.patch<ApprovalApplication>(`${base}/status`, {
        status: decision === "Start review" ? "under_review" : "docs_required",
        note: optionalNote,
      });
    }
    if (decision === "Approve") return api.put<ApprovalApplication>(`${pickerBase(id)}/approve`, { note: optionalNote });
    if (decision === "Reject") return api.put<ApprovalApplication>(`${pickerBase(id)}/reject`, { reason: note.trim() });
    const status = decision === "Start review" ? "under_review" : "docs_required";
    return api.patch<ApprovalApplication>(`${pickerBase(id)}/status`, { status, note: optionalNote });
  },

  /** `reviewer` is the reviewer's user id; the backend checks they are authorised and stores the assignment. */
  async assignReviewer(kind: WorkerKind, id: string, reviewer: string): Promise<ApprovalApplication> {
    if (kind === "picker") return api.patch<ApprovalApplication>(`${pickerBase(id)}/reviewer`, { reviewerId: reviewer });
    return api.patch<ApprovalApplication>(`/api/v1/admin/rider-applications/${id}`, { reviewerId: reviewer });
  },

  async getVerificationData(kind: WorkerKind, pickerId: string): Promise<PickerVerificationData> {
    try {
      const url = kind === "rider"
        ? `/api/v1/admin/rider-applications/${pickerId}/documents`
        : `${pickerBase(pickerId)}/documents`;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = await api.get<any>(url);
      const d = (res as { data?: PickerVerificationData })?.data ?? (res as PickerVerificationData);
      return {
        documents: d?.documents ?? [],
        faceImageUrl: d?.faceImageUrl ?? null,
        faceVerificationStatus: d?.faceVerificationStatus ?? "pending",
        vehicleCheckStatus: d?.vehicleCheckStatus ?? "pending",
        docsRequiredItems: d?.docsRequiredItems ?? [],
        docsRequiredMessage: d?.docsRequiredMessage ?? "",
      };
    } catch {
      return { documents: [], faceImageUrl: null, faceVerificationStatus: "pending", vehicleCheckStatus: "pending", docsRequiredItems: [], docsRequiredMessage: "" };
    }
  },

  async reviewDocument(kind: WorkerKind, pickerId: string, docId: string, action: "approve" | "reject", rejectionReason?: string): Promise<void> {
    const base = kind === "rider" ? `/api/v1/admin/rider-applications/${pickerId}` : pickerBase(pickerId);
    await api.patch(`${base}/documents/${docId}/review`, { action, rejectionReason });
  },

  async overrideFaceVerification(kind: WorkerKind, pickerId: string, action: "approve" | "reject"): Promise<void> {
    const base = kind === "rider" ? `/api/v1/admin/rider-applications/${pickerId}` : pickerBase(pickerId);
    await api.patch(`${base}/face-verification/override`, { action });
  },

  async updateVehicleCheck(kind: WorkerKind, pickerId: string, action: "approve" | "reject"): Promise<void> {
    const base = kind === "rider" ? `/api/v1/admin/rider-applications/${pickerId}` : pickerBase(pickerId);
    await api.patch(`${base}/vehicle-check`, { action });
  },

  async requestInformation(kind: WorkerKind, pickerId: string, items: string[], message: string): Promise<void> {
    const base = kind === "rider" ? `/api/v1/admin/rider-applications/${pickerId}` : pickerBase(pickerId);
    await api.post(`${base}/request-info`, { items, message });
  },

  async getAvailableReviewers(kind: WorkerKind, pickerId: string): Promise<ReviewerOption[]> {
    try {
      const base = kind === "rider" ? `/api/v1/admin/rider-applications/${pickerId}` : pickerBase(pickerId);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = await api.get<any>(`${base}/available-reviewers`);
      const d = (res as { data?: ReviewerOption[] })?.data ?? (res as ReviewerOption[]);
      return Array.isArray(d) ? d : [];
    } catch {
      return [];
    }
  },

  async getActionLogs(kind: WorkerKind, pickerId: string): Promise<ActionLogEntry[]> {
    try {
      const base = kind === "rider" ? `/api/v1/admin/rider-applications/${pickerId}` : pickerBase(pickerId);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = await api.get<any>(`${base}/action-logs`);
      const d = (res as { data?: ActionLogEntry[] })?.data ?? (res as ActionLogEntry[]);
      return Array.isArray(d) ? d : [];
    } catch {
      return [];
    }
  },
};
