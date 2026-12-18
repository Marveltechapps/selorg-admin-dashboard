import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input, FieldLabel } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { api } from "@/lib/apiClient";
import { ORDER_ACTION_FORMS } from "@/types/order";
import type { OrderActionId } from "@/types/order";

interface OrderActionDialogProps {
  action: OrderActionId | null;
  onClose: () => void;
  onSubmit: (values: Record<string, string>) => void;
  isSubmitting?: boolean;
  title?: string;
  /** When set, rider/picker lists show only workers who can take this order now (current holder excluded). */
  orderId?: string;
}

export function OrderActionDialog({ action, onClose, onSubmit, isSubmitting, title, orderId }: OrderActionDialogProps) {
  const fields = useMemo(() => (action ? ORDER_ACTION_FORMS[action] : []), [action]);
  const people = useQuery({
    queryKey: ["order-action-people", action, orderId ?? null],
    enabled: action === "Reassign rider" || action === "Reassign picker",
    queryFn: async () => {
      if (orderId) {
        // Only workers who are online, checked in and free — never the current holder.
        const kind = action === "Reassign rider" ? "riders" : "pickers";
        const res = await api.get<Array<{ id?: string; _id?: string; name?: string; phone?: string; mobile?: string; activeOrders?: number }>>(
          `/api/v1/admin/orders/${encodeURIComponent(orderId)}/assignable-${kind}`,
        );
        const rows = Array.isArray(res) ? res : [];
        return rows
          .map((row) => ({ id: row.id ?? row._id, row }))
          .filter((x): x is { id: string; row: typeof x.row } => Boolean(x.id))
          .map(({ id, row }) => {
            const contact = row.phone || row.mobile;
            const load = typeof row.activeOrders === "number" ? ` · ${row.activeOrders} active` : "";
            return { value: id, label: `${row.name || id}${contact ? ` · ${contact}` : ""}${load}` };
          });
      }
      const path = action === "Reassign rider" ? "/api/v1/admin/riders" : "/api/v1/admin/picker/pickers";
      const res = await api.get<Array<{ id?: string; name?: string; kind?: string }>>(path);
      const rows = Array.isArray(res) ? res : [];
      return rows
        .filter((row) => row.id && (action === "Reassign rider" ? row.kind !== "picker" : row.kind !== "rider"))
        .map((row) => ({ value: row.id as string, label: row.name || (row.id as string) }));
    },
  });

  const schema = useMemo(() => {
    const shape: Record<string, z.ZodTypeAny> = {};
    for (const f of fields) {
      shape[f.id] = f.required ? z.string().min(1, `${f.label} is required`) : z.string().optional();
    }
    return z.object(shape);
  }, [fields]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<Record<string, string>>({
    resolver: zodResolver(schema) as Resolver<Record<string, string>>,
    defaultValues: Object.fromEntries(fields.map((f) => [f.id, ""])),
  });

  useEffect(() => {
    if (action) reset(Object.fromEntries(fields.map((f) => [f.id, ""])));
  }, [action, fields, reset]);

  if (!action) return null;

  function submit(values: Record<string, string>) {
    onSubmit(values);
  }

  return (
    <Dialog
      open={Boolean(action)}
      onOpenChange={(open) => !open && onClose()}
      title={title ?? action}
      description={
        action === "Add internal note" || action === "Cancel order"
          ? "This is written to the order record."
          : action === "Reassign rider" || action === "Reassign picker"
            ? "Assignment uses the live directory. The request fails if the backend rejects it."
            : "This action is only sent when a backend operation exists."
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button variant="primary" isLoading={isSubmitting} onClick={handleSubmit(submit)} type="button">
            Confirm
          </Button>
        </>
      }
    >
      <form className="stack" onSubmit={handleSubmit(submit)} noValidate>
        {fields.map((f) => (
          <div key={f.id} style={{ marginBottom: 14 }}>
            <FieldLabel>{f.label}</FieldLabel>
            {f.kind === "select" ? (
              <Select
                value={watch(f.id) || ""}
                onValueChange={(v) => setValue(f.id, v, { shouldValidate: true })}
                options={
                  f.id === "picker" || f.id === "rider"
                    ? (people.data ?? [])
                    : (f.options ?? []).map((o) => ({ value: o, label: o }))
                }
                placeholder={
                  (f.id === "picker" || f.id === "rider") && people.isLoading
                    ? "Loading directory…"
                    : (f.id === "picker" || f.id === "rider") && orderId && people.data?.length === 0
                      ? `No ${f.id} is online and available right now`
                      : `Select ${f.label.toLowerCase()}`
                }
              />
            ) : f.kind === "textarea" ? (
              <textarea
                {...register(f.id)}
                rows={3}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "11px 13px",
                  border: "1px solid var(--bd)",
                  borderRadius: 10,
                  background: "var(--card)",
                  color: "var(--tx)",
                  fontFamily: "inherit",
                  fontSize: 13,
                  resize: "vertical",
                }}
              />
            ) : (
              <Input {...register(f.id)} />
            )}
            {(f.id === "picker" || f.id === "rider") && people.isError ? (
              <div style={{ marginTop: 6, fontSize: 11.5, fontWeight: 600, color: "var(--red-tx)" }}>
                {(people.error as Error).message}
              </div>
            ) : null}
            {errors[f.id] ? (
              <div style={{ marginTop: 6, fontSize: 11.5, fontWeight: 600, color: "var(--red-tx)" }}>
                {errors[f.id]?.message as string}
              </div>
            ) : null}
          </div>
        ))}
      </form>
    </Dialog>
  );
}
