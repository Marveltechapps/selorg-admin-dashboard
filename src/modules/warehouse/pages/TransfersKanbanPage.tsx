import { useMemo, useState } from "react";
import {
  useAcceptWDTransfer,
  useDispatchWDTransfer,
  usePackWDTransfer,
  useRejectWDTransfer,
  useWDTransferRequests,
} from "@/modules/warehouse/hooks/useWDTransfers";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { toneForStatus } from "@/services/warehouse/transferStatus";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { WorkspaceRow } from "@/types/common";
import type { WDTransferRequest } from "@/types/warehouse";
import styles from "./TransfersKanbanPage.module.css";

const STAGES: { status: WDTransferRequest["status"]; label: string }[] = [
  { status: "pending", label: "Pending approval" },
  { status: "accepted", label: "Approved" },
  { status: "packed", label: "Picking" },
  { status: "dispatched", label: "In transit" },
  { status: "completed", label: "Completed" },
];

const EXTRA: { status: WDTransferRequest["status"]; label: string }[] = [
  { status: "rejected", label: "Rejected" },
  { status: "cancelled", label: "Cancelled" },
];

const COLUMNS = ["Transfer", "To dark store", "Requested", "Approved", "Dispatched", "Received", "Status"];

const sum = (request: WDTransferRequest, key: "requested_qty" | "approved_qty" | "packed_qty" | "received_qty") =>
  request.items.reduce((total, item) => total + (item[key] || 0), 0);

function stageLabel(status: WDTransferRequest["status"]): string {
  return [...STAGES, ...EXTRA].find((stage) => stage.status === status)?.label ?? status;
}

function actionLabel(status: WDTransferRequest["status"]): string | null {
  if (status === "pending") return "Approve";
  if (status === "accepted") return "Pack";
  if (status === "packed") return "Dispatch";
  return null;
}

export function TransfersKanbanPage() {
  const { data: requests = [], isLoading, isError, refetch, dataUpdatedAt } = useWDTransferRequests();
  const { data: stores = [] } = useStoreRecords();
  const accept = useAcceptWDTransfer();
  const pack = usePackWDTransfer();
  const dispatch = useDispatchWDTransfer();
  const reject = useRejectWDTransfer();
  const connected = useOpsConnection();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canApprove = can("transfers", "approve") || can("wh-approvals", "approve");
  const canReject = can("transfers", "reject") || can("wh-approvals", "reject");
  const canFulfil = can("transfers", "assign") || can("wh-approvals", "assign");
  const [view, setView] = useState<ViewMode>("workspace");
  const [rejectTarget, setRejectTarget] = useState<WDTransferRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [dispatchTarget, setDispatchTarget] = useState<WDTransferRequest | null>(null);
  const [driver, setDriver] = useState({ driver_name: "", driver_phone: "", vehicle_no: "" });
  const [dispatchTouched, setDispatchTouched] = useState(false);

  const storeName = useMemo(() => {
    const names = new Map(stores.map((store) => [store.code, store.name]));
    return (code: string) => names.get(code) ?? code;
  }, [stores]);

  const columns = useMemo(
    () => [...STAGES, ...EXTRA.filter((stage) => requests.some((request) => request.status === stage.status))],
    [requests],
  );

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load store transfers." onRetry={() => refetch()} />;

  const failed = (what: string) => (err: Error) => pushToast(`Couldn't ${what}: ${err.message}`, "error");
  const busy = accept.isPending || pack.isPending || dispatch.isPending || reject.isPending;

  function runAction(request: WDTransferRequest) {
    if (request.status === "pending") {
      accept.mutate(
        { id: request.transfer_id },
        {
          onSuccess: () => pushToast(`${request.transfer_id} approved`, "success"),
          onError: failed("approve"),
        },
      );
      return;
    }
    if (request.status === "accepted") {
      pack.mutate(
        { id: request.transfer_id },
        {
          onSuccess: () => pushToast(`${request.transfer_id} packed`, "success"),
          onError: failed("pack"),
        },
      );
      return;
    }
    if (request.status === "packed") {
      setDriver({ driver_name: "", driver_phone: "", vehicle_no: "" });
      setDispatchTouched(false);
      setDispatchTarget(request);
    }
  }

  const dispatchError =
    driver.driver_name.trim().length < 2 ? "Enter the driver's name."
      : !/^(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(driver.driver_phone.trim()) ? "Enter a valid 10-digit Indian mobile number."
        : !/^[A-Z]{2}[\s-]?\d{1,2}[\s-]?[A-Z]{0,3}[\s-]?\d{1,4}$/i.test(driver.vehicle_no.trim()) ? "Enter a valid vehicle number, e.g. TN 01 AB 1234."
          : null;

  function canAct(request: WDTransferRequest): boolean {
    if (request.status === "pending") return canApprove;
    if (request.status === "accepted" || request.status === "packed") return canFulfil;
    return false;
  }

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="transfers" />

      <div className={styles.headerRow}>
        <span className={styles.livePill} data-live={connected}>
          {connected ? "Live" : "Refreshing every 15s"}
          {dataUpdatedAt ? ` · ${new Date(dataUpdatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}` : ""}
        </span>
        <ViewToggle view={view} onChange={setView} />
      </div>

      {requests.length === 0 ? (
        <p className={styles.empty}>No store transfers yet. Dark stores raise them from Goods Requests.</p>
      ) : view === "list" ? (
        <RecordsListTable
          columns={COLUMNS}
          rows={requests.map((request): WorkspaceRow => [
            request.transfer_id,
            storeName(request.dark_store_id),
            String(sum(request, "requested_qty")),
            request.status === "pending" ? "—" : String(sum(request, "approved_qty")),
            ["dispatched", "completed"].includes(request.status) ? String(sum(request, "packed_qty")) : "—",
            request.status === "completed" ? String(sum(request, "received_qty")) : "—",
            { label: stageLabel(request.status), tone: toneForStatus(stageLabel(request.status)) },
          ])}
        />
      ) : (
        <div className={styles.board}>
          {columns.map((stage) => {
            const cards = requests.filter((request) => request.status === stage.status);
            return (
              <div key={stage.status} className={styles.column}>
                <div className={styles.columnHeader}>
                  <span className={styles.columnTitle}>{stage.label}</span>
                  <span className={styles.columnCount}>{cards.length}</span>
                </div>
                <div className={styles.columnBody}>
                  {cards.map((request) => {
                    const label = actionLabel(request.status);
                    return (
                      <Card key={request.transfer_id} className={styles.cardEl}>
                        <div className={styles.cardTop}>
                          <span className={styles.cardId}>{request.transfer_id}</span>
                          <Badge label={`${request.items.length} SKU`} tone="grey" />
                        </div>
                        <div className={styles.cardStore}>{storeName(request.dark_store_id)}</div>
                        <div className={styles.cardMeta}>
                          <span>Requested · {sum(request, "requested_qty")}</span>
                          <span>Approved · {request.status === "pending" ? "—" : sum(request, "approved_qty")}</span>
                        </div>
                        <div className={styles.cardFigs}>
                          <div className={styles.cardFig}>
                            <span className={styles.cardFigValue}>{["dispatched", "completed"].includes(request.status) ? sum(request, "packed_qty") : "—"}</span>
                            <span className={styles.cardFigLabel}>Dispatched</span>
                          </div>
                          <div className={styles.cardFig}>
                            <span className={styles.cardFigValue}>{request.status === "completed" ? sum(request, "received_qty") : "—"}</span>
                            <span className={styles.cardFigLabel}>Received</span>
                          </div>
                        </div>
                        <div className={styles.cardBottom}>
                          <Badge label={stage.label} tone={toneForStatus(stage.label)} />
                          {label && canAct(request) ? (
                            <Button size="sm" isLoading={busy} onClick={() => runAction(request)}>
                              {label}
                            </Button>
                          ) : null}
                          {request.status === "pending" && canReject ? (
                            <Button size="sm" variant="ghost" disabled={busy} onClick={() => { setRejectReason(""); setRejectTarget(request); }}>
                              Reject
                            </Button>
                          ) : null}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog
        open={!!rejectTarget}
        onOpenChange={(open) => { if (!open && !reject.isPending) setRejectTarget(null); }}
        title={`Reject ${rejectTarget?.transfer_id ?? "request"}`}
        description="The dark store sees this reason."
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => setRejectTarget(null)} disabled={reject.isPending}>Cancel</Button>
            <Button
              size="sm"
              variant="danger"
              isLoading={reject.isPending}
              disabled={rejectReason.trim().length < 3}
              onClick={() => rejectTarget && reject.mutate(
                { id: rejectTarget.transfer_id, reason: rejectReason.trim() },
                {
                  onSuccess: () => { pushToast(`${rejectTarget.transfer_id} rejected`, "success"); setRejectTarget(null); },
                  onError: failed("reject"),
                },
              )}
            >
              Reject
            </Button>
          </>
        }
      >
        <textarea
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Reason for rejecting"
          rows={3}
          style={{ width: "100%", boxSizing: "border-box", padding: 8, border: "1px solid var(--bd)", borderRadius: 8, font: "inherit", background: "var(--card)", color: "var(--tx)" }}
        />
      </Dialog>

      <Dialog
        open={!!dispatchTarget}
        onOpenChange={(open) => { if (!open && !dispatch.isPending) setDispatchTarget(null); }}
        title={`Dispatch ${dispatchTarget?.transfer_id ?? "transfer"}`}
        description="Dispatch deducts the packed units from warehouse stock."
        footer={
          <>
            <Button size="sm" variant="secondary" onClick={() => setDispatchTarget(null)} disabled={dispatch.isPending}>Cancel</Button>
            <Button
              size="sm"
              variant="primary"
              isLoading={dispatch.isPending}
              onClick={() => {
                setDispatchTouched(true);
                if (!dispatchTarget || dispatchError) return;
                dispatch.mutate(
                  { id: dispatchTarget.transfer_id, details: driver },
                  {
                    onSuccess: () => { pushToast(`${dispatchTarget.transfer_id} dispatched`, "success"); setDispatchTarget(null); },
                    onError: failed("dispatch"),
                  },
                );
              }}
            >
              Dispatch
            </Button>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input placeholder="Driver name" value={driver.driver_name} onChange={(e) => setDriver((d) => ({ ...d, driver_name: e.target.value }))} style={{ padding: 8, border: "1px solid var(--bd)", borderRadius: 8, font: "inherit" }} />
          <input placeholder="Driver phone" value={driver.driver_phone} onChange={(e) => setDriver((d) => ({ ...d, driver_phone: e.target.value }))} style={{ padding: 8, border: "1px solid var(--bd)", borderRadius: 8, font: "inherit" }} />
          <input placeholder="Vehicle number" value={driver.vehicle_no} onChange={(e) => setDriver((d) => ({ ...d, vehicle_no: e.target.value }))} style={{ padding: 8, border: "1px solid var(--bd)", borderRadius: 8, font: "inherit" }} />
          {dispatchTouched && dispatchError ? <p style={{ margin: 0, fontSize: 12, color: "var(--red-tx, #b91c1c)" }}>{dispatchError}</p> : null}
        </div>
      </Dialog>
    </div>
  );
}
