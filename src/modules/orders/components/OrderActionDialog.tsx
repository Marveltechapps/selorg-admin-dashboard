import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMemo } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input, FieldLabel } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ORDER_ACTION_FORMS } from "@/types/order";
import type { OrderActionId } from "@/types/order";

interface OrderActionDialogProps {
  action: OrderActionId | null;
  onClose: () => void;
  onSubmit: (values: Record<string, string>) => void;
  isSubmitting?: boolean;
}

export function OrderActionDialog({ action, onClose, onSubmit, isSubmitting }: OrderActionDialogProps) {
  const fields = useMemo(() => (action ? ORDER_ACTION_FORMS[action] : []), [action]);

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
    resolver: zodResolver(schema),
    defaultValues: Object.fromEntries(fields.map((f) => [f.id, ""])),
  });

  if (!action) return null;

  function submit(values: Record<string, string>) {
    onSubmit(values);
    reset();
  }

  return (
    <Dialog
      open={Boolean(action)}
      onOpenChange={(open) => !open && onClose()}
      title={action}
      description={`This is written to the order's activity log and audit trail.`}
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
                options={(f.options ?? []).map((o) => ({ value: o, label: o }))}
                placeholder={`Select ${f.label.toLowerCase()}`}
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
