import { useState } from "react";
import { CheckCircle, RefreshCw, AlertTriangle, ChevronDown, ChevronUp, PackageCheck, ArrowRight } from "lucide-react";
import { useDarkstoreWDRequests, useReceiveWDTransfer, useDarkstoreWDTransferLogs } from "@/modules/darkstore/hooks/useWDTransferRequests";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { ActionTimeline } from "@/components/ui/ActionTimeline";
import { useUiStore } from "@/store/uiStore";
import type { WDTransferRequest } from "@/types/warehouse";
import styles from "./DarkstoreTransferRequestsPage.module.css";

// ── Receive dialog ─────────────────────────────────────────────────────────────

function ReceiveDialog({
  request, open, onClose, onConfirm, loading,
}: {
  request: WDTransferRequest; open: boolean; onClose: () => void;
  onConfirm: (items: Array<{ sku: string; received_qty: number }>) => void; loading: boolean;
}) {
  const [qtys, setQtys] = useState<Record<string, number>>(
    Object.fromEntries(request.items.map((i) => [i.sku, i.packed_qty])),
  );
  const hasMismatch = request.items.some((i) => (qtys[i.sku] ?? i.packed_qty) !== i.packed_qty);

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title={`Receive & Verify — ${request.transfer_id}`}
      description="Check each item against packed quantities. Edit received qty if there's a shortfall or damage."
      footer={
        <>
          <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button size="sm" variant="primary" isLoading={loading}
            onClick={() => onConfirm(request.items.map((i) => ({ sku: i.sku, received_qty: qtys[i.sku] ?? i.packed_qty })))}>
            <CheckCircle size={13} /> Confirm Receipt &amp; Update Stock
          </Button>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {request.driver_name && (
          <div style={{ background: "var(--soft)", borderRadius: 8, padding: "8px 12px", fontSize: 12, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <span>Driver: <strong>{request.driver_name}</strong></span>
            {request.driver_phone && <span>{request.driver_phone}</span>}
            {request.vehicle_no && <span>Vehicle: <strong>{request.vehicle_no}</strong></span>}
            {request.dispatch_date && <span>Dispatched: {new Date(request.dispatch_date).toLocaleString()}</span>}
          </div>
        )}
        {hasMismatch && (
          <div style={{ background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: 8, padding: "8px 12px", fontSize: 12, display: "flex", gap: 8, alignItems: "center", color: "#92400e" }}>
            <AlertTriangle size={14} /> Quantity mismatch — stock will update using your verified quantities.
          </div>
        )}
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              {["SKU", "Product", "Packed", "Received Qty"].map((h, i) => (
                <th key={h} style={{ textAlign: i < 2 ? "left" : "right", padding: "6px 8px", fontWeight: 700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {request.items.map((item) => {
              const received = qtys[item.sku] ?? item.packed_qty;
              const mismatch = received !== item.packed_qty;
              return (
                <tr key={item.sku} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                  <td style={{ padding: "6px 8px", fontFamily: "var(--font-mono)", fontSize: 11 }}>{item.sku}</td>
                  <td style={{ padding: "6px 8px" }}>{item.product_name || "—"}</td>
                  <td style={{ padding: "6px 8px", textAlign: "right", color: "var(--mu)" }}>{item.packed_qty}</td>
                  <td style={{ padding: "6px 8px", textAlign: "right" }}>
                    <input type="number" min={0} value={received}
                      onChange={(e) => setQtys((p) => ({ ...p, [item.sku]: Number(e.target.value) }))}
                      style={{ width: 64, fontSize: 12, padding: "3px 6px", border: `1px solid ${mismatch ? "#f59e0b" : "var(--border)"}`, borderRadius: 4, textAlign: "right", background: mismatch ? "#fef3c7" : "inherit" }}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#166534" }}>
          ✅ After confirmation: warehouse stock decreases and your store stock increases automatically.
        </div>
      </div>
    </Dialog>
  );
}

// ── Awaiting receipt card ──────────────────────────────────────────────────────

function AwaitingCard({ request, storeId, onReceive }: { request: WDTransferRequest; storeId: string; onReceive: (r: WDTransferRequest) => void }) {
  const [showLog, setShowLog] = useState(false);
  const { data: logs = [], isLoading: logsLoading } = useDarkstoreWDTransferLogs(request.transfer_id, storeId, showLog);
  const totalPacked = request.items.reduce((s, i) => s + i.packed_qty, 0);

  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 800, fontFamily: "var(--font-mono)" }}>{request.transfer_id}</span>
            <Badge label="Awaiting Receipt" tone="orange" />
          </div>
          <div style={{ fontSize: 12, color: "var(--mu)", display: "flex", gap: 10, flexWrap: "wrap" }}>
            <span>{request.items.length} SKU(s) · {totalPacked} units packed</span>
            {request.dispatch_date && <span>Dispatched {new Date(request.dispatch_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>}
            {request.driver_name && <span>Driver: {request.driver_name}</span>}
            {request.vehicle_no && <span>Vehicle: {request.vehicle_no}</span>}
          </div>
        </div>
        <Button size="sm" variant="primary" onClick={() => onReceive(request)}>
          <CheckCircle size={12} /> Receive &amp; Verify
        </Button>
      </div>

      <div style={{ borderTop: "1px solid var(--border)", padding: "8px 16px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr>
              {["SKU", "Product", "Requested", "Approved", "Packed"].map((h, i) => (
                <th key={h} style={{ textAlign: i < 2 ? "left" : "right", padding: "5px 8px", fontWeight: 700, color: "var(--mu)", fontSize: 11, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {request.items.map((item) => (
              <tr key={item.sku} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                <td style={{ padding: "5px 8px", fontFamily: "var(--font-mono)", fontSize: 11 }}>{item.sku}</td>
                <td style={{ padding: "5px 8px" }}>{item.product_name || "—"}</td>
                <td style={{ padding: "5px 8px", textAlign: "right", color: "var(--mu)" }}>{item.requested_qty}</td>
                <td style={{ padding: "5px 8px", textAlign: "right", color: "var(--mu)" }}>{item.approved_qty || "—"}</td>
                <td style={{ padding: "5px 8px", textAlign: "right", fontWeight: 700 }}>{item.packed_qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ borderTop: "1px solid var(--border)", padding: "8px 16px" }}>
        <button onClick={() => setShowLog((v) => !v)}
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, color: "var(--mu)", display: "flex", alignItems: "center", gap: 4 }}>
          {showLog ? <ChevronUp size={13} /> : <ChevronDown size={13} />} Activity Log
        </button>
        {showLog && <div style={{ marginTop: 10 }}><ActionTimeline logs={logs} isLoading={logsLoading} /></div>}
      </div>
    </Card>
  );
}

// ── Received / in-store card ───────────────────────────────────────────────────

function ReceivedCard({ request }: { request: WDTransferRequest }) {
  const [expanded, setExpanded] = useState(false);
  const totalReceived = request.items.reduce((s, i) => s + i.received_qty, 0);
  const receivedAt = request.updatedAt ? new Date(request.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", cursor: "pointer" }} onClick={() => setExpanded((v) => !v)}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 800, fontFamily: "var(--font-mono)" }}>{request.transfer_id}</span>
            <Badge label="Stock Updated" tone="green" />
          </div>
          <div style={{ fontSize: 12, color: "var(--mu)", display: "flex", gap: 10, flexWrap: "wrap" }}>
            <span>{request.items.length} SKU(s) · {totalReceived} units moved to store</span>
            <span>Received {receivedAt}</span>
            {request.driver_name && <span>Driver: {request.driver_name}</span>}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: "6px 12px", fontSize: 12, fontWeight: 700, color: "#16a34a" }}>
            <PackageCheck size={13} />
            {totalReceived} units added to Store Products
          </div>
          {expanded ? <ChevronUp size={14} style={{ color: "var(--mu)" }} /> : <ChevronDown size={14} style={{ color: "var(--mu)" }} />}
        </div>
      </div>

      {/* Items breakdown */}
      {expanded && (
        <div style={{ borderTop: "1px solid var(--border)", padding: "10px 16px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: "var(--soft)" }}>
                {["SKU", "Product", "Packed", "Received", "Status"].map((h, i) => (
                  <th key={h} style={{ textAlign: i < 2 ? "left" : "right", padding: "6px 10px", fontWeight: 700, color: "var(--mu)", fontSize: 11, textTransform: "uppercase", borderBottom: "1px solid var(--border)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {request.items.map((item) => {
                const mismatch = item.received_qty < item.packed_qty;
                return (
                  <tr key={item.sku} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                    <td style={{ padding: "7px 10px", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--mu)" }}>{item.sku}</td>
                    <td style={{ padding: "7px 10px", fontWeight: 500 }}>{item.product_name || "—"}</td>
                    <td style={{ padding: "7px 10px", textAlign: "right", color: "var(--mu)" }}>{item.packed_qty}</td>
                    <td style={{ padding: "7px 10px", textAlign: "right", fontWeight: 700, color: mismatch ? "#d97706" : "#16a34a" }}>{item.received_qty}</td>
                    <td style={{ padding: "7px 10px", textAlign: "right" }}>
                      {mismatch
                        ? <span style={{ fontSize: 11, color: "#d97706", fontWeight: 600 }}>⚠ Short by {item.packed_qty - item.received_qty}</span>
                        : <span style={{ fontSize: 11, color: "#16a34a", fontWeight: 600 }}>✓ Full qty</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--mu)" }}>
            <ArrowRight size={12} />
            Stock has been added to Store Products. View current quantities in Store Products or Store Inventory.
          </div>
        </div>
      )}
    </Card>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────

export function DarkstoreReceivePage() {
  const { data: storeRecords = [] } = useStoreRecords();
  const [selectedStoreCode, setSelectedStoreCode] = useState("");
  const storeId = selectedStoreCode || storeRecords[0]?.code || "";

  const [tab, setTab] = useState<"awaiting" | "received">("awaiting");

  const { data: dispatched = [], isLoading: loadingDispatched, isError: errDispatched, refetch: refetchDispatched } =
    useDarkstoreWDRequests(storeId, "dispatched");
  const { data: completed = [], isLoading: loadingCompleted, isError: errCompleted, refetch: refetchCompleted } =
    useDarkstoreWDRequests(storeId, "completed");

  const receiveTransfer = useReceiveWDTransfer(storeId);
  const pushToast = useUiStore((s) => s.pushToast);
  const [receiveTarget, setReceiveTarget] = useState<WDTransferRequest | null>(null);

  const isLoading = loadingDispatched || loadingCompleted;
  const isError = errDispatched || errCompleted;

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load shipments." onRetry={() => { void refetchDispatched(); void refetchCompleted(); }} />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

      {/* Banner */}
      <Card style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ fontSize: 13, fontWeight: 800 }}>🏬 Inbound to Store — Receive &amp; Move Stock</div>
        <div style={{ fontSize: 12, color: "var(--mu)" }}>
          Verify dispatched shipments and confirm receipt to move items into your store stock.
        </div>
      </Card>

      {/* Store selector + toolbar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {storeRecords.length > 1 ? (
            <select
              value={storeId}
              onChange={(e) => setSelectedStoreCode(e.target.value)}
              style={{ height: 32, padding: "0 10px", border: "1px solid var(--bd)", borderRadius: 6, background: "var(--bg)", color: "var(--tx)", fontSize: 13, outline: "none" }}
            >
              {storeRecords.map((s) => (
                <option key={s._id} value={s.code}>{s.name} ({s.code})</option>
              ))}
            </select>
          ) : storeRecords[0] ? (
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--tx)" }}>{storeRecords[0].name}</span>
          ) : null}

          {/* Tabs */}
          <div style={{ display: "flex", gap: 2, background: "var(--soft)", borderRadius: 8, padding: 3 }}>
            <button onClick={() => setTab("awaiting")} style={{
              padding: "5px 14px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700,
              background: tab === "awaiting" ? "var(--card, #fff)" : "transparent",
              color: tab === "awaiting" ? "var(--tx)" : "var(--mu)",
              boxShadow: tab === "awaiting" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
            }}>
              Awaiting Receipt {dispatched.length > 0 && <span style={{ background: "#f59e0b", color: "#fff", borderRadius: 10, padding: "1px 6px", fontSize: 10, marginLeft: 4 }}>{dispatched.length}</span>}
            </button>
            <button onClick={() => setTab("received")} style={{
              padding: "5px 14px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700,
              background: tab === "received" ? "var(--card, #fff)" : "transparent",
              color: tab === "received" ? "var(--tx)" : "var(--mu)",
              boxShadow: tab === "received" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
            }}>
              Received {completed.length > 0 && <span style={{ background: "#16a34a", color: "#fff", borderRadius: 10, padding: "1px 6px", fontSize: 10, marginLeft: 4 }}>{completed.length}</span>}
            </button>
          </div>
        </div>

        <Button size="sm" variant="ghost" onClick={() => { void refetchDispatched(); void refetchCompleted(); }}>
          <RefreshCw size={13} /> Refresh
        </Button>
      </div>

      {/* Content */}
      {tab === "awaiting" ? (
        dispatched.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0", fontSize: 13, color: "var(--mu)" }}>
            No dispatched shipments awaiting receipt
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {dispatched.map((r) => (
              <AwaitingCard key={r.transfer_id} request={r} storeId={storeId} onReceive={(req) => setReceiveTarget(req)} />
            ))}
          </div>
        )
      ) : (
        completed.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0", fontSize: 13, color: "var(--mu)" }}>
            No completed receipts yet
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {completed.map((r) => (
              <ReceivedCard key={r.transfer_id} request={r} />
            ))}
          </div>
        )
      )}

      {receiveTarget && (
        <ReceiveDialog
          request={receiveTarget}
          open={!!receiveTarget}
          onClose={() => setReceiveTarget(null)}
          loading={receiveTransfer.isPending}
          onConfirm={(items) =>
            receiveTransfer.mutate(
              { id: receiveTarget.transfer_id, items },
              {
                onSuccess: () => {
                  pushToast(`${receiveTarget.transfer_id} received — stock added to store`, "success");
                  setReceiveTarget(null);
                  void refetchDispatched();
                  void refetchCompleted();
                },
                onError: () => pushToast("Failed to confirm receipt", "error"),
              },
            )
          }
        />
      )}
    </div>
  );
}
