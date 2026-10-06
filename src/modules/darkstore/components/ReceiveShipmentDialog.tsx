import { useState } from "react";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import type { WDTransferRequest } from "@/types/warehouse";

/** Verify a dispatched warehouse shipment line by line, then move the verified quantities into store stock. */
export function ReceiveShipmentDialog({
  request,
  open,
  onClose,
  onConfirm,
  loading,
}: {
  request: WDTransferRequest;
  open: boolean;
  onClose: () => void;
  onConfirm: (items: Array<{ sku: string; received_qty: number }>) => void;
  loading: boolean;
}) {
  const [qtys, setQtys] = useState<Record<string, number>>(
    Object.fromEntries(request.items.map((i) => [i.sku, i.packed_qty])),
  );
  const received = (sku: string, packed: number) => qtys[sku] ?? packed;
  const shortLines = request.items.filter((i) => received(i.sku, i.packed_qty) < i.packed_qty);
  const totalReceived = request.items.reduce((s, i) => s + received(i.sku, i.packed_qty), 0);

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !v && !loading && onClose()}
      title={`Receive & Verify — ${request.transfer_id}`}
      description="Check each item against the packed quantity. Lower the received qty for any shortfall or damage."
      footer={
        <>
          <Button size="sm" variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button
            size="sm"
            variant="primary"
            isLoading={loading}
            onClick={() => onConfirm(request.items.map((i) => ({ sku: i.sku, received_qty: received(i.sku, i.packed_qty) })))}
          >
            <CheckCircle size={13} /> Confirm Receipt &amp; Update Stock ({totalReceived})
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
            {request.dispatch_date && <span>Dispatched: {new Date(request.dispatch_date).toLocaleString("en-IN")}</span>}
          </div>
        )}

        {shortLines.length > 0 && (
          <div style={{ background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: 8, padding: "8px 12px", fontSize: 12, display: "flex", gap: 8, alignItems: "center", color: "#92400e" }}>
            <AlertTriangle size={14} />
            {shortLines.length} line{shortLines.length > 1 ? "s" : ""} short. Stock will update with your verified quantities.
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
              const value = received(item.sku, item.packed_qty);
              const short = value < item.packed_qty;
              return (
                <tr key={item.sku} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                  <td style={{ padding: "6px 8px", fontFamily: "var(--font-mono)", fontSize: 11 }}>{item.sku}</td>
                  <td style={{ padding: "6px 8px" }}>{item.product_name || "—"}</td>
                  <td style={{ padding: "6px 8px", textAlign: "right", color: "var(--mu)" }}>{item.packed_qty}</td>
                  <td style={{ padding: "6px 8px", textAlign: "right" }}>
                    <input
                      type="number"
                      min={0}
                      max={item.packed_qty}
                      aria-label={`Received quantity for ${item.sku}`}
                      value={value}
                      onChange={(e) => {
                        const n = Math.floor(Number(e.target.value));
                        setQtys((p) => ({ ...p, [item.sku]: Number.isFinite(n) ? Math.min(Math.max(0, n), item.packed_qty) : 0 }));
                      }}
                      style={{
                        width: 64,
                        fontSize: 12,
                        padding: "3px 6px",
                        border: `1px solid ${short ? "#f59e0b" : "var(--border)"}`,
                        borderRadius: 4,
                        textAlign: "right",
                        background: short ? "#fef3c7" : "inherit",
                      }}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div style={{ background: "var(--soft)", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "var(--mu)" }}>
          After confirmation: <strong>warehouse stock decreases</strong> and <strong>your store stock increases</strong> by the verified quantities. The shipment is then locked.
        </div>
      </div>
    </Dialog>
  );
}
