import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { FieldLabel, Input } from "@/components/ui/Input";
import type { RbacRole } from "@/services/roles";
import styles from "../pages/RolesPage.module.css";

const ROLE_NAME = /^[A-Za-z][A-Za-z0-9 &()/.-]*$/;

export const createRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Role name must be at least 3 characters")
    .max(40, "Role name must be at most 40 characters")
    .regex(ROLE_NAME, "Use letters, numbers, spaces and & ( ) / . - only, starting with a letter"),
  description: z.string().trim().max(200, "Description must be at most 200 characters"),
  baseRole: z.string().min(1, "Choose the role this one is based on"),
});
export type CreateRoleValues = z.infer<typeof createRoleSchema>;

const SCOPE_HINT: Record<RbacRole["scope"], string> = {
  global: "Users see every location.",
  warehouse: "Users only see their assigned warehouse.",
  darkstore: "Users only see their assigned dark store.",
  stall: "Users only see their own stall.",
};

export function CreateRoleDialog({
  open,
  onOpenChange,
  bases,
  existingNames,
  isLoading,
  error,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bases: RbacRole[];
  existingNames: string[];
  isLoading: boolean;
  error: string | null;
  onSubmit: (values: CreateRoleValues) => void;
}) {
  const form = useForm<CreateRoleValues>({
    resolver: zodResolver(
      createRoleSchema.refine((v) => !existingNames.some((n) => n.toLowerCase() === v.name.trim().toLowerCase()), {
        message: "A role with this name already exists",
        path: ["name"],
      })
    ),
    defaultValues: { name: "", description: "", baseRole: "" },
  });
  const { register, handleSubmit, reset, watch, formState } = form;

  useEffect(() => {
    if (open) reset({ name: "", description: "", baseRole: "" });
  }, [open, reset]);

  const base = bases.find((b) => b.key === watch("baseRole"));

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isLoading) onOpenChange(next);
      }}
      title="Create role"
      description="A new role starts with the permissions of the role it is based on. Adjust them in the matrix after creating it."
      footer={
        <div className={styles.dialogActions}>
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="primary" isLoading={isLoading} onClick={handleSubmit(onSubmit)}>
            Create role
          </Button>
        </div>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.field}>
          <FieldLabel>Role name</FieldLabel>
          <Input autoFocus maxLength={40} placeholder="e.g. Night Shift Supervisor" error={formState.errors.name?.message} {...register("name")} />
        </div>
        <div className={styles.field}>
          <FieldLabel>Based on</FieldLabel>
          <select className={styles.select} aria-invalid={Boolean(formState.errors.baseRole) || undefined} {...register("baseRole")}>
            <option value="">Choose a role</option>
            {bases.map((b) => (
              <option key={b.key} value={b.key}>
                {b.name}
              </option>
            ))}
          </select>
          {formState.errors.baseRole ? <div className={styles.formError}>{formState.errors.baseRole.message}</div> : null}
          {base ? (
            <div className={styles.notice} style={{ padding: 0 }}>
              Starts with {base.permissions.length} permissions. {SCOPE_HINT[base.scope]}
            </div>
          ) : null}
        </div>
        <div className={styles.field}>
          <FieldLabel>Description (optional)</FieldLabel>
          <textarea className={styles.select} rows={3} maxLength={200} placeholder="What this role is for" {...register("description")} />
          {formState.errors.description ? <div className={styles.formError}>{formState.errors.description.message}</div> : null}
        </div>
        {error ? <div className={styles.formError}>{error}</div> : null}
      </form>
    </Dialog>
  );
}
