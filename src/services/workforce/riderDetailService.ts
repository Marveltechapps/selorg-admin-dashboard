import { api } from "@/lib/apiClient";

export type RiderOrderOutcome = "delivered" | "failed" | "rider_cancelled" | "in_progress" | "customer_cancelled" | "offered";

export interface RiderTimelineEvent {
  status: string;
  at: string | null;
  actor: string;
  note: string;
}

export interface RiderHistoryOrder {
  id: string;
  orderNumber: string;
  outcome: RiderOrderOutcome;
  status: string;
  riderStage: string;
  deliveryType: "standard" | "bulk";
  bulkBatchId: string | null;
  customerName: string;
  address: string;
  itemCount: number;
  total: number;
  paymentMode: string;
  paymentStatus: string;
  codCollected: number | null;
  payout: number;
  payoutBreakdown: { base?: number; distance?: number; incentive?: number } | null;
  distanceKm: number | null;
  etaMinutes: number | null;
  isPriority: boolean;
  slaDeadline: string | null;
  onTime: boolean | null;
  otpVerified: boolean;
  podUrl: string | null;
  rating: number | null;
  ratingComment: string;
  createdAt: string | null;
  assignedAt: string | null;
  acceptedAt: string | null;
  arrivedAtStoreAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  failedAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  cancelNote: string;
  deliveryMinutes: number | null;
  timeline: RiderTimelineEvent[];
}

export interface RiderBulkStop {
  seq: number;
  orderNumber: string;
  customerName: string;
  address: string;
  status: string;
  paymentMode: string;
  codCollected: number | null;
  deliveredAt: string | null;
  failedAt: string | null;
  failureReason: string | null;
}

export interface RiderBulkBatch {
  id: string;
  batchId: string;
  status: string;
  hubName: string;
  vehicleType: string;
  stops: number;
  delivered: number;
  failed: number;
  distanceKm: number | null;
  durationMinutes: number | null;
  earnings: number;
  codCollected: number;
  assignedAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  stopList: RiderBulkStop[];
}

export interface RiderOnlineSession {
  id: string;
  source: "shift" | "shiftless";
  start: string | null;
  end: string | null;
  minutes: number;
  breakMinutes: number;
  ordersCompleted: number;
  status: string;
  checkoutType: string | null;
}

export interface RiderDay {
  date: string;
  deliveries: number;
  cancelled: number;
  failed: number;
  earnings: number;
  cod: number;
  distanceKm: number;
  onlineMinutes: number;
}

export interface RiderCashEntry {
  id: string;
  type: "cod_collected" | "deposit" | "adjustment";
  direction: "in" | "out";
  amount: number;
  label: string;
  orderNumber: string | null;
  batchId: string | null;
  method: string | null;
  ref: string | null;
  status: string;
  note: string;
  createdAt: string | null;
}

export interface RiderDocumentRecord {
  _id: string;
  type: string;
  side: string | null;
  url: string | null;
  documentNumber: string | null;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string | null;
  superseded: boolean;
  reviewedAt: string | null;
  createdAt: string | null;
}

export interface RiderActivityLog {
  id: string;
  action: string;
  entityType: string | null;
  entityId: string | null;
  details: Record<string, unknown>;
  createdAt: string | null;
}

export interface RiderHistory {
  month: string;
  serverNow: string;
  profile: {
    id: string;
    uniqueId: string;
    name: string;
    phone: string | null;
    altPhone: string | null;
    email: string | null;
    loginMethod: string | null;
    gender: string | null;
    dob: string | null;
    age: number | null;
    photoUrl: string | null;
    address: string | null;
    emergencyContact: { name?: string; phone?: string; relation?: string } | null;
    status: string;
    statusReason: string | null;
    joinedAt: string | null;
    approvedAt: string | null;
    lastSeenAt: string | null;
    deletionRequestedAt: string | null;
    deletionReason: string | null;
    hub: { key: string | null; name: string | null; address: string | null };
    hubChange?: import("@/types/workforce").WorkerHubChange | null;
    vehicle: { type: string | null; registration: string | null; deliveryMode: string };
    language: string;
    preferences: Record<string, unknown>;
    employment: Record<string, unknown> | null;
  };
  live: {
    isOnline: boolean;
    onlineSince: string | null;
    onBreak: boolean;
    activeOrderId: string | null;
    activeBatchId: string | null;
    batteryLevel: number | null;
    lastLocation: { latitude: number; longitude: number; at: string | null } | null;
  };
  lifetime: {
    totalTrips: number;
    delivered: number;
    rating: number | null;
    ratingCount: number;
    onTimePct: number | null;
    totalEarnings: number;
  };
  summary: {
    orders: number;
    delivered: number;
    riderCancelled: number;
    failed: number;
    inProgress: number;
    onTimePct: number | null;
    avgDeliveryMinutes: number | null;
    avgRating: number | null;
    distanceKm: number;
    earnings: number;
    adjustments?: number;
    codCollected: number;
    cashDeposited: number;
    onlineMinutes: number;
    activeDays: number;
    bulkBatches: number;
  };
  daily: RiderDay[];
  onboarding: {
    application: {
      applicationId: string;
      status: string;
      submittedAt: string | null;
      reviewedAt: string | null;
      rejectionReason: string | null;
      steps: Record<string, boolean>;
      vehicleCheckStatus: string;
      faceVerificationStatus: string;
      docsRequiredItems: string[];
      docsRequiredMessage: string;
    } | null;
    faceVerificationStatus: string;
    faceImageUrl: string | null;
    trainingCompleted: boolean;
    trainingCompletedAt: string | null;
    trainingProgress: Record<string, number>;
    kit: { items: string[]; acknowledgedAt: string | null } | null;
    acceptedTermsVersion: string | null;
    acceptedPrivacyVersion: string | null;
    infoRequest: { items: string[]; message?: string; requestedAt: string | null } | null;
  };
  documents: RiderDocumentRecord[];
  payout: {
    wallet: { available: number; pending: number; reserved: number; totalEarnings: number };
    cashInHand: number;
    upi: { id: string; name: string | null; status: string; rejectionReason: string | null } | null;
    bankAccounts: Array<{ id: string; holder: string; account: string; ifsc: string; bank: string | null; isPrimary: boolean; status: string; rejectionReason: string | null }>;
    transactions: Array<{ id: string; type: "credit" | "debit"; amount: number; description: string; referenceId: string | null; status: string; createdAt: string | null }>;
    withdrawals: Array<{ id: string; amount: number; status: string; rejectionReason: string | null; createdAt: string | null; approvedAt: string | null; paidAt: string | null }>;
  };
  cashLedger: RiderCashEntry[];
  orders: RiderHistoryOrder[];
  bulkBatches: RiderBulkBatch[];
  sessions: RiderOnlineSession[];
  shifts: Array<{ id: string; date: string | null; name: string; window: string | null; hub: string | null; status: string; startedAt: string | null; completedAt: string | null }>;
  tracking: Array<{ latitude: number; longitude: number; accuracy: number | null; speed: number | null; batteryLevel: number | null; orderId: string | null; batchId: string | null; recordedAt: string | null }>;
  devices: Array<{ id: string; platform: string; deviceId: string | null; appVersion: string | null; isActive: boolean; lastSeenAt: string | null; active: boolean }>;
  support: {
    tickets: Array<{ id: string; ticketNumber: string; subject: string; category: string; priority: string; status: string; orderNumber: string | null; slaBreached: boolean; createdAt: string | null; updatedAt: string | null; resolvedAt: string | null }>;
    issues: Array<{ id: string; type: string; reason: string; description: string; status: string; ticketId: string | null; createdAt: string | null }>;
  };
  notifications: Array<{ id: string; type: string; title: string; body: string; read: boolean; createdAt: string | null }>;
  activity: RiderActivityLog[];
}

const base = (id: string) => `/api/v1/admin/riders/${id}`;

export const riderDetailService = {
  getHistory(id: string, month?: string): Promise<RiderHistory> {
    return api.get<RiderHistory>(`${base(id)}/history`, { month });
  },
  setStatus(id: string, status: "ACTIVE" | "SUSPENDED" | "BLOCKED", note?: string): Promise<unknown> {
    return api.patch(`${base(id)}/status`, { status, note });
  },
  reviewDocument(id: string, docId: string, action: "approve" | "reject", rejectionReason?: string): Promise<unknown> {
    return api.patch(`${base(id)}/documents/${docId}/review`, { action, rejectionReason });
  },
  addNote(id: string, note: string): Promise<RiderActivityLog> {
    return api.post<RiderActivityLog>(`${base(id)}/notes`, { note });
  },
  updateProfile(id: string, input: RiderProfileInput): Promise<unknown> {
    return api.patch(`${base(id)}/profile`, input);
  },
  adjustEarnings(id: string, input: RiderEarningsAdjustment): Promise<{ referenceId: string; balanceAfter: number }> {
    return api.post(`${base(id)}/earnings/adjust`, input);
  },
};

export interface RiderProfileInput {
  name?: string;
  email?: string;
  vehicleType?: string;
  vehicleRegistrationNumber?: string;
  emergencyContact?: { name: string; phone: string; relation?: string };
}

export interface RiderEarningsAdjustment {
  type: "credit" | "debit";
  amount: number;
  reason: string;
}
