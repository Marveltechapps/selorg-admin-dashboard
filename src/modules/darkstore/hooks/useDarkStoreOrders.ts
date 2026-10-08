import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";

export interface DarkStoreOrder {
  _id: string;
  orderId?: string;
  orderNumber: string;
  status: string;
  priority?: string;
  zone?: string;
  itemCount?: number;
  bagId?: string;
  rackLocation?: string;
  riderName?: string | null;
  riderId?: string | null;
  riderStage?: string | null;
  hubKey?: string;
  paymentStatus: string;
  customerOrderStatus?: string;
  totalBill: number;
  itemTotal: number;
  storeId?: string;
  createdAt: string;
  assignedAt?: string;
  startedAt?: string;
  completedAt?: string;
  customer_name?: string;
  customer_phone?: string;
  picker_name?: string;
  picker_mobile?: string;
}

export interface DarkStoreOrderKpis {
  totalOrders: number;
  totalRevenue: number;
  byStatus: Record<string, number>;
}

interface OrdersMeta { total: number; page: number; limit: number }
interface OrdersEnvelope { data: DarkStoreOrder[]; meta: OrdersMeta }

export function useDarkStoreOrders(
  storeId: string | null,
  opts?: { status?: string; page?: number; limit?: number },
) {
  const { status, page = 1, limit = 50 } = opts ?? {};
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) params.set("status", status);

  return useQuery({
    queryKey: ["ds-orders", storeId, status, page, limit],
    queryFn: async (): Promise<OrdersEnvelope> => {
      if (!storeId) return { data: [], meta: { total: 0, page: 1, limit } };
      // ResponseFormatter.success wraps the payload one level:
      // HTTP body = { success:true, data: { data:[...], meta:{...} } }
      // handleResponse unwraps body.data → { data:[...], meta:{...} }
      const res = await api.get<OrdersEnvelope>(`/api/v1/admin/darkstores/${storeId}/orders?${params}`);
      // Defensive: handle both shapes just in case
      if (Array.isArray(res)) return { data: res, meta: { total: (res as DarkStoreOrder[]).length, page, limit } };
      if (Array.isArray((res as OrdersEnvelope).data)) return res as OrdersEnvelope;
      return { data: [], meta: { total: 0, page, limit } };
    },
    enabled: !!storeId,
  });
}

export interface HHDItemDetail {
  _id: string;
  itemCode: string;
  name: string;
  quantity: number;
  scannedQuantity: number;
  category?: string;
  status: string;
  location?: string;
  packSize?: string;
  mrp?: number;
}

export interface HHDBagDetail {
  bagId: string;
  status: string;
  size?: string;
  sizeLabel?: string;
}

export interface HHDPhotoDetail {
  photoUrl: string;
  verified: boolean;
  bagId: string;
}

export interface HHDPickerDetail {
  _id: string;
  name?: string;
  mobile?: string;
  role?: string;
  deviceId?: string;
  lastLogin?: string;
  shift?: { startTime?: string; endTime?: string; dailyTarget?: number };
}

/**
 * The delivery rider ("delivery boy") of the linked customer order. Acceptance
 * of an open offer writes `pickerId` on the customer order, so the admin API
 * resolves it there — the HHD pick ticket's own riderName is usually blank.
 */
export interface RiderDetail {
  _id: string;
  name: string;
  phone?: string | null;
  vehicleType?: string | null;
  vehicleNumber?: string | null;
  isOnline?: boolean;
  riderStage?: string | null;
  assignedAt?: string | null;
  acceptedAt?: string | null;
  arrivedAtStoreAt?: string | null;
  pickedUpAt?: string | null;
  deliveredAt?: string | null;
  riderPayout?: number;
  etaMinutes?: number | null;
  distanceKm?: number | null;
  bagCode?: string | null;
  dispatchBay?: string | null;
}

export interface CustomerOrderDetail {
  _id: string;
  orderNumber: string;
  status: string;
  totalBill: number;
  itemTotal: number;
  deliveryFee?: number;
  paymentMethod?: { methodType?: string; displayLabel?: string };
  deliveryAddress?: { line1?: string; line2?: string; city?: string; pincode?: string; landmark?: string };
  customer_name?: string;
  customer_phone?: string;
  riderStage?: string | null;
  items?: Array<{ productName?: string; quantity?: number; price?: number; variantSize?: string }>;
}

export interface DarkStoreOrderDetail {
  order: DarkStoreOrder & {
    lineCount?: number;
    unitCount?: number;
    pickTimeSeconds?: number;
    slaDueAt?: string;
    recommendedBagSize?: string;
    targetRackCode?: string;
    targetRiderName?: string;
    riderId?: string;
  };
  picker: HHDPickerDetail | null;
  rider: RiderDetail | null;
  items: HHDItemDetail[];
  bag: HHDBagDetail | null;
  photos: HHDPhotoDetail[];
  customerOrder: CustomerOrderDetail | null;
}

export function useDarkStoreOrderDetail(storeId: string | null, orderId: string | null) {
  return useQuery({
    queryKey: ["ds-order-detail", storeId, orderId],
    queryFn: async (): Promise<DarkStoreOrderDetail> => {
      const res = await api.get<DarkStoreOrderDetail>(`/api/v1/admin/darkstores/${storeId}/orders/${orderId}`);
      return res;
    },
    enabled: !!storeId && !!orderId,
  });
}

export interface PickerOption {
  _id: string;
  name?: string;
  mobile?: string;
  role?: string;
  deviceId?: string;
  activeOrders: number;
  shift?: { startTime?: string; endTime?: string; dailyTarget?: number };
}

/**
 * Pickers who can take work at this store right now (checked in, online, not
 * on break). With an orderId the picker who already owns it is excluded.
 */
export function useDarkStorePickers(storeId: string | null, orderId?: string | null) {
  return useQuery({
    queryKey: ["ds-pickers", storeId, orderId ?? null],
    queryFn: async (): Promise<PickerOption[]> => {
      if (!storeId) return [];
      const q = orderId ? `?orderId=${encodeURIComponent(orderId)}` : "";
      return api.get<PickerOption[]>(`/api/v1/admin/darkstores/${storeId}/pickers${q}`);
    },
    enabled: !!storeId,
    // Availability changes as pickers check in/out or take breaks.
    refetchInterval: 30_000,
  });
}

export function useAssignPicker(storeId: string, orderId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (pickerId: string) =>
      api.post(`/api/v1/admin/darkstores/${storeId}/orders/${orderId}/assign`, { pickerId }),
    onSuccess: () => invalidateAssignment(qc, storeId, orderId),
  });
}

export function useAutoAssignPicker(storeId: string, orderId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      api.post(`/api/v1/admin/darkstores/${storeId}/orders/${orderId}/auto-assign`, {}),
    onSuccess: () => invalidateAssignment(qc, storeId, orderId),
  });
}

function invalidateAssignment(qc: ReturnType<typeof useQueryClient>, storeId: string, orderId: string) {
  qc.invalidateQueries({ queryKey: ["ds-orders", storeId] });
  qc.invalidateQueries({ queryKey: ["ds-order-detail", storeId, orderId] });
  qc.invalidateQueries({ queryKey: ["ds-order-kpis", storeId] });
  qc.invalidateQueries({ queryKey: ["ds-assignment-logs", storeId, orderId] });
}

export interface AssignmentLog {
  _id: string;
  orderId: string;
  action: 'assigned' | 'auto_assigned' | 'reassigned' | 'auto_reassigned' | 'unassigned';
  fromPickerName?: string;
  toPickerName?: string;
  adminId?: string;
  note?: string;
  createdAt: string;
}

export function useDarkStoreAssignmentLogs(storeId: string | null, orderId: string | null) {
  return useQuery({
    queryKey: ["ds-assignment-logs", storeId, orderId],
    queryFn: async (): Promise<AssignmentLog[]> => {
      if (!storeId || !orderId) return [];
      return api.get<AssignmentLog[]>(`/api/v1/admin/darkstores/${storeId}/orders/${orderId}/assignment-logs`);
    },
    enabled: !!storeId && !!orderId,
  });
}

export function useDarkStoreOrderKpis(storeId: string | null) {
  return useQuery({
    queryKey: ["ds-order-kpis", storeId],
    queryFn: async (): Promise<DarkStoreOrderKpis> => {
      if (!storeId) return { totalOrders: 0, totalRevenue: 0, byStatus: {} };
      // ResponseFormatter.success({ totalOrders, byStatus }) → api.get returns { totalOrders, byStatus }
      const res = await api.get<DarkStoreOrderKpis>(`/api/v1/admin/darkstores/${storeId}/orders/kpis`);
      return res;
    },
    enabled: !!storeId,
  });
}
