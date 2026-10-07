import { useEffect, useState, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { WorkerKind } from "@/types/workforce";
import styles from "./WorkerStatusDialog.module.css";

const MIN_REASON = 5;
const MAX_REASON = 500;

/** Suspend (reason required) / reactivate confirmation shared by the rider and picker screens. */
export function WorkerStatusDialog({
  open,
  onOpenChange,
  kind,
  name,
  suspending,
  isLoading,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kind: WorkerKind;
  name: string;
  suspending: boolean;
  isLoading?: boolean;
  onConfirm: (reason?: string) => void;
  children?: ReactNode;
}) {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (open) {
      setReason("");
      setTouched(false);
    }
  }, [open]);

  const trimmed = reason.trim();
  const error = suspending && touched && trimmed.length < MIN_REASON ? `Reason must be at least ${MIN_REASON} characters` : undefined;
  const label = kind === "rider" ? "rider" : "picker";

  function confirm() {
    if (isLoading) return;
    if (suspending && trimmed.length < MIN_REASON) {
      setTouched(true);
      return;
    }
    onConfirm(suspending ? trimmed : undefined);
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={suspending ? `Suspend ${name}?` : `Reactivate ${name}?`}
      description={
        suspending
          ? `The ${label} is taken offline immediately, signed out of the app and can't be rostered or assigned work until reactivated.`
          : `The ${label} can sign in, go online and be assigned work again.`
      }
      confirmLabel={suspending ? `Suspend ${label}` : `Reactivate ${label}`}
      tone={suspending ? "danger" : "primary"}
      isLoading={isLoading}
      onConfirm={confirm}
    >
      {suspending ? (
        <label className={styles.field}>
          Reason *
          <textarea
            className={styles.textarea}
            rows={3}
            maxLength={MAX_REASON}
            value={reason}
            placeholder="Recorded in the audit log and shown on the profile"
            onChange={(e) => setReason(e.target.value)}
            onBlur={() => setTouched(true)}
          />
          {error ? <span className={styles.error}>{error}</span> : null}
        </label>
      ) : null}
      {children}
    </ConfirmDialog>
  );
}
