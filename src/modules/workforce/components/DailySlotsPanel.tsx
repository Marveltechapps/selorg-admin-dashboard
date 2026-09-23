import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { usePickerSlots, useCreatePickerSlot, useCancelPickerSlot } from "../hooks/useShifts";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useUiStore } from "@/store/uiStore";
import type { PickerSlot } from "@/services/workforce/pickerSlotsService";

const STATUS_TONE: Record<string, "success" | "warning" | "error" | "default"> = {
  SCHEDULED: "default",
  ACTIVE: "success",
  COMPLETED: "warning",
  CANCELLED: "error",
};

const QUICK_SLOTS = [
  { name: "Morning", startTime: "06:00", endTime: "10:00" },
  { name: "Midday",  startTime: "10:00", endTime: "14:00" },
  { name: "Afternoon", startTime: "14:00", endTime: "18:00" },
  { name: "Evening", startTime: "18:00", endTime: "22:00" },
];

interface Props {
  /** ISO date string e.g. "2026-09-23" */
  date: string;
}

export function DailySlotsPanel({ date }: Props) {
  const { data: slots = [], isLoading } = usePickerSlots(date);
  const create = useCreatePickerSlot(date);
  const cancel = useCancelPickerSlot(date);
  const pushToast = useUiStore((s) => s.pushToast);

  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", startTime: "", endTime: "", capacity: "10", basePay: "" });

  function applyQuick(q: (typeof QUICK_SLOTS)[0]) {
    setForm((f) => ({ ...f, name: q.name, startTime: q.startTime, endTime: q.endTime }));
  }

  function submitCreate() {
    if (!form.name || !form.startTime || !form.endTime) return;
    create.mutate(
      {
        name: form.name,
        date,
        startTime: form.startTime,
        endTime: form.endTime,
        capacity: parseInt(form.capacity) || 10,
        basePay: form.basePay ? parseFloat(form.basePay) : undefined,
      },
      {
        onSuccess: () => {
          pushToast(`Slot "${form.name}" published for ${date}`, "success");
          setCreating(false);
          setForm({ name: "", startTime: "", endTime: "", capacity: "10", basePay: "" });
        },
        onError: () => pushToast("Could not create slot", "error"),
      }
    );
  }

  function handleCancel(slot: PickerSlot) {
    if (!confirm(`Cancel "${slot.name}"? Riders with bookings will be unassigned.`)) return;
    cancel.mutate(slot.id, {
      onSuccess: () => pushToast(`"${slot.name}" cancelled`, "success"),
      onError: () => pushToast("Could not cancel slot", "error"),
    });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontWeight: 700, fontSize: 13 }}>
          Daily slots · {date}
          {!isLoading && (
            <span style={{ marginLeft: 8, fontWeight: 500, fontSize: 11, color: "var(--mu)" }}>
              {slots.filter((s) => s.status !== "CANCELLED").length} active
            </span>
          )}
        </span>
        <Button size="sm" variant="primary" onClick={() => setCreating(true)}>
          <Plus size={12} /> Publish slot
        </Button>
      </div>

      {isLoading ? (
        <div style={{ fontSize: 12, color: "var(--mu)", padding: "12px 0" }}>Loading…</div>
      ) : slots.length === 0 ? (
        <Card style={{ padding: 16, textAlign: "center" }}>
          <p style={{ fontSize: 12, color: "var(--mu)", margin: 0 }}>
            No slots published for this date. Riders will see "No shifts available".
          </p>
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {slots.map((slot) => (
            <Card key={slot.id} style={{ padding: "12px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>
                    {slot.name} · {slot.startTime} – {slot.endTime}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--mu)", marginTop: 3, display: "flex", gap: 10 }}>
                    <span>Capacity: {slot.bookedCount}/{slot.capacity}</span>
                    {slot.basePay && <span>₹{slot.basePay}/hr</span>}
                    {slot.hasIncentive && <span>+incentive</span>}
                    {slot.isSurge && <span>+surge</span>}
                    {slot.warehouseKey && <span>Hub: {slot.warehouseKey}</span>}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Badge label={slot.status} tone={STATUS_TONE[slot.status] ?? "default"} />
                  {slot.status === "SCHEDULED" && (
                    <button
                      onClick={() => handleCancel(slot)}
                      title="Cancel slot"
                      style={{ background: "none", border: "none", cursor: "pointer", color: "var(--danger, #ef4444)", padding: 4 }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={creating}
        onOpenChange={(v) => { if (!v) setCreating(false); }}
        title="Publish a shift slot"
        footer={
          <Button variant="primary" isLoading={create.isPending} onClick={submitCreate}>
            Publish
          </Button>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <FieldLabel>Quick fill</FieldLabel>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {QUICK_SLOTS.map((q) => (
                <button
                  key={q.name}
                  type="button"
                  onClick={() => applyQuick(q)}
                  style={{ padding: "5px 11px", border: "1px solid var(--bd)", borderRadius: 20, background: "var(--card)", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
                >
                  {q.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <FieldLabel>Slot name</FieldLabel>
            <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Morning" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <FieldLabel>Start time</FieldLabel>
              <Input type="time" value={form.startTime} onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))} />
            </div>
            <div>
              <FieldLabel>End time</FieldLabel>
              <Input type="time" value={form.endTime} onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <FieldLabel>Capacity (riders)</FieldLabel>
              <Input type="number" value={form.capacity} onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))} placeholder="10" />
            </div>
            <div>
              <FieldLabel>Base pay (₹/hr)</FieldLabel>
              <Input type="number" value={form.basePay} onChange={(e) => setForm((f) => ({ ...f, basePay: e.target.value }))} placeholder="120" />
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
