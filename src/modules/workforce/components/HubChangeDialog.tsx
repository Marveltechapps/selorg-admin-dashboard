import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin } from "lucide-react";
import { useDecideHubChange, useSetWorkerHub, useWorkforceHubs } from "@/modules/workforce/hooks/useDirectory";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { FieldLabel } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { useUiStore } from "@/store/uiStore";
import type { WorkerHubChange, WorkerKind } from "@/types/workforce";
import styles from "./HubChangeDialog.module.css";

const MODULE_BY_KIND: Record<WorkerKind, string> = { rider: "rider-dir", picker: "picker-dir" };

function when(iso?: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function HubChangeMarks({ hubChange }: { hubChange?: WorkerHubChange | null }) {
  if (!hubChange?.request && !hubChange?.notice?.denoted) return null;
  const notice = hubChange.notice;
  const from = notice?.fromHubName ? ` from ${notice.fromHubName}` : "";
  return (
    <>
      {hubChange.request ? (
        <div className={styles.note}>Hub change requested · {hubChange.request.toHubName}</div>
      ) : null}
      {notice?.denoted ? (
        <div className={styles.noteChanged}>Hub changed{from} to {notice.toHubName}</div>
      ) : null}
    </>
  );
}

export function HubChangeBanner({ hubChange }: { hubChange?: WorkerHubChange | null }) {
  if (!hubChange?.request && !hubChange?.notice?.denoted) return null;
  const notice = hubChange.notice;
  return (
    <>
      {hubChange.request ? (
        <div className={styles.banner}>
          <div className={styles.bannerTitle}>Hub change requested</div>
          <div className={styles.bannerBody}>
            {hubChange.request.fromHubName ? `${hubChange.request.fromHubName} → ` : ""}
            {hubChange.request.toHubName}
            {hubChange.request.reason ? ` · ${hubChange.request.reason}` : ""}
            {hubChange.request.requestedAt ? ` · ${when(hubChange.request.requestedAt)}` : ""}
          </div>
        </div>
      ) : null}
      {notice?.denoted ? (
        <div className={styles.banner} data-kind="changed">
          <div className={styles.bannerTitle}>
            Hub changed{notice.acknowledged ? "" : " · not confirmed in the app yet"}
          </div>
          <div className={styles.bannerBody}>
            {notice.fromHubName ? `${notice.fromHubName} → ` : ""}
            {notice.toHubName} · {when(notice.changedAt)}
          </div>
        </div>
      ) : null}
    </>
  );
}

export function HubChangeQueue({
  kind,
  people,
}: {
  kind: WorkerKind;
  people: Array<{ id: string; name: string; uniqueId?: string; hubChange?: WorkerHubChange | null }>;
}) {
  const navigate = useNavigate();
  const waiting = people.filter((person) => person.hubChange?.request);
  if (!waiting.length) return null;
  const noun = kind === "rider" ? "Riders" : "Pickers";
  return (
    <Card className={styles.queue}>
      <div className={styles.queueTitle}>Hub change requests</div>
      <div className={styles.queueHint}>
        {noun} asked to move. Open the profile to approve the request or set a different hub.
      </div>
      <div className={styles.chips}>
        {waiting.map((person) => (
          <Button
            key={person.id}
            size="sm"
            onClick={() => navigate(`/${MODULE_BY_KIND[kind]}/${person.id}`)}
          >
            <MapPin size={13} />
            {person.name}
            {person.uniqueId ? ` · ${person.uniqueId}` : ""}
            {person.hubChange?.request ? ` → ${person.hubChange.request.toHubName}` : ""}
          </Button>
        ))}
      </div>
    </Card>
  );
}

export function HubChangeDialog({
  open,
  onOpenChange,
  kind,
  personId,
  personName,
  currentHub,
  hubChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kind: WorkerKind;
  personId: string;
  personName: string;
  currentHub: string;
  hubChange?: WorkerHubChange | null;
}) {
  const pushToast = useUiStore((s) => s.pushToast);
  const hubs = useWorkforceHubs(open);
  const setHub = useSetWorkerHub(kind, personId);
  const decide = useDecideHubChange(kind, personId);
  const request = hubChange?.request ?? null;
  const [hubId, setHubId] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!open) return;
    setNote("");
    setHubId(request?.toHubKey || hubs.data?.[0]?.id || "");
  }, [open, request?.toHubKey, hubs.data]);

  const options = (hubs.data ?? []).map((hub) => ({
    value: hub.id,
    label: hub.address ? `${hub.name} · ${hub.address}` : hub.name,
  }));
  const busy = setHub.isPending || decide.isPending;

  function fail(error: unknown, fallback: string) {
    pushToast((error as Error)?.message || fallback, "error");
  }

  function approve() {
    decide.mutate(
      { decision: "approve" },
      {
        onSuccess: () => {
          pushToast(`${personName} moved to ${request?.toHubName || "the requested hub"}`, "success");
          onOpenChange(false);
        },
        onError: (error) => fail(error, "Couldn't approve the hub change"),
      },
    );
  }

  function reject() {
    decide.mutate(
      { decision: "reject", note: note.trim() || undefined },
      {
        onSuccess: () => {
          pushToast(`Hub change declined for ${personName}`, "success");
          onOpenChange(false);
        },
        onError: (error) => fail(error, "Couldn't decline the hub change"),
      },
    );
  }

  function save() {
    if (!hubId) {
      pushToast("Choose a hub", "error");
      return;
    }
    setHub.mutate(hubId, {
      onSuccess: () => {
        const name = hubs.data?.find((hub) => hub.id === hubId)?.name || "the new hub";
        pushToast(`${personName} now works from ${name}`, "success");
        onOpenChange(false);
      },
      onError: (error) => fail(error, "Couldn't change the hub"),
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Change hub · ${personName}`}
      description={`Current hub: ${currentHub || "none"}. The app shows a hub-changed mark until they confirm it.`}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
          <Button variant="primary" onClick={save} isLoading={setHub.isPending} disabled={busy || !hubId}>
            Change hub
          </Button>
        </>
      }
    >
      {request ? (
        <div className={styles.banner}>
          <div className={styles.bannerTitle}>Request waiting</div>
          <div className={styles.bannerBody}>
            {request.fromHubName ? `${request.fromHubName} → ` : "Move to "}
            {request.toHubName}. {request.reason}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <Button size="sm" variant="primary" onClick={approve} isLoading={decide.isPending} disabled={busy}>
              Approve request
            </Button>
          </div>
          <div className={styles.field} style={{ marginTop: 10, marginBottom: 0 }}>
            <FieldLabel>Decline note, optional</FieldLabel>
            <textarea className={styles.reason} value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
            <Button size="sm" variant="danger" onClick={reject} disabled={busy}>Decline request</Button>
          </div>
        </div>
      ) : null}
      <div className={styles.field} style={{ marginTop: request ? 14 : 0 }}>
        <FieldLabel>Set hub</FieldLabel>
        <Select
          value={hubId}
          onValueChange={setHubId}
          options={options}
          placeholder={hubs.isLoading ? "Loading hubs…" : "Choose a hub"}
          disabled={hubs.isLoading || options.length === 0}
          aria-label="Hub"
        />
      </div>
    </Dialog>
  );
}
