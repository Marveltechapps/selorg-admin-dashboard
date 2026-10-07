import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, MessageCircleQuestion, UserPlus, FileText, ShieldCheck, ShieldX, ExternalLink, ClipboardCheck, Loader2 } from "lucide-react";
import { useApplications, useDecideApplication, useAssignReviewer, usePickerVerification, useReviewDocument, useOverrideFaceVerification, useUpdateVehicleCheck, useRequestInformation, useAvailableReviewers, useActionLogs } from "@/modules/approvals/hooks/useApprovals";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Select } from "@/components/ui/Select";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { useUiStore } from "@/store/uiStore";
import { usePermission } from "@/hooks/usePermission";
import type { WorkerKind, DocItem, PickerVerificationData, ActionLogEntry } from "@/types/approval";
import type { ApprovalApplication } from "@/types/approval";
import type { ModuleId } from "@/constants/nav";
import styles from "./ApprovalWorkspacePage.module.css";

const REVIEWERS_BY_KIND: Record<WorkerKind, string[]> = {
  rider: ["Rider Ops · Arjun", "Rider Ops · Nisha"],
  picker: ["Store Ops · Nisha", "Store Ops · Divya", "Store Ops · Sanjay", "Store Ops · Rekha", "Store Ops · Arjun"],
};

const LABELS: Record<WorkerKind, { location: string; verification: string; detail: string; moduleId: ModuleId }> = {
  rider: { location: "Zone", verification: "KYC", detail: "Vehicle check", moduleId: "rider-approvals" },
  picker: { location: "Preferred store", verification: "Identity", detail: "Shift preference", moduleId: "picker-approvals" },
};

const TABS = ["All", "Needs review", "Documents required", "Approved", "Rejected"];

const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function normalizeStatus(status: string): string {
  return status.toLowerCase().replace(/[\s_-]+/g, "_");
}

function tabFor(status: string): string {
  const s = normalizeStatus(status);
  if (s === "approved" || s === "active") return "Approved";
  if (s === "rejected") return "Rejected";
  if (s === "docs_required" || s === "documents_required") return "Documents required";
  return "Needs review";
}

const REVIEW_CHECKS = [
  "Identity details verified against ID proof",
  "Face photo matches identity document",
  "All KYC documents are valid and legible",
  "Shift preference / role noted correctly",
];

interface StartReviewModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
  selected: ApprovalApplication;
  verificationData: PickerVerificationData | undefined;
  verifLoading: boolean;
  kind: WorkerKind;
  mode: "start" | "complete";
}

function StartReviewModal({ open, onClose, onConfirm, isPending, selected, verificationData, verifLoading, kind, mode }: StartReviewModalProps) {
  const isComplete = mode === "complete";
  const [checks, setChecks] = useState<boolean[]>(REVIEW_CHECKS.map(() => false));
  const allTicked = checks.every(Boolean);

  function toggle(i: number) {
    setChecks((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  }

  function handleConfirm() {
    onConfirm();
    setChecks(REVIEW_CHECKS.map(() => false));
  }

  const docs = verificationData?.documents ?? [];
  const faceVerified =
    verificationData?.faceVerificationStatus === "verified" ||
    verificationData?.faceVerificationStatus === "overridden_approved";

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => { if (!v) onClose(); }}
      title={isComplete ? `Complete Review — ${selected.applicant}` : `Start Review — ${selected.applicant}`}
      description={isComplete
        ? "All checks passed. Verify the details below, tick each item, then confirm to approve this applicant."
        : "Verify all details below, tick each check, then confirm to begin the review."}
      footer={
        <>
          <Button onClick={onClose} disabled={isPending}>Cancel</Button>
          <Button
            variant="primary"
            onClick={handleConfirm}
            disabled={!allTicked || isPending}
            isLoading={isPending}
          >
            <ClipboardCheck size={14} /> {isComplete ? "Confirm & Approve" : "Confirm & Start Review"}
          </Button>
        </>
      }
    >
      {/* ── Applicant header ── */}
      <div className={styles.rvHeader}>
        <span className={styles.rvAvatar}>{selected.applicant.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}</span>
        <div className={styles.rvHeaderBody}>
          <div className={styles.rvName}>{selected.applicant}</div>
          <div className={styles.rvId}>{selected.id}</div>
        </div>
        <Badge label={selected.status.label} tone={selected.status.tone} />
      </div>

      {/* ── Profile fields ── */}
      <div className={styles.rvSection}>
        <div className={styles.rvSectionTitle}>Profile Details</div>
        <div className={styles.rvFields}>
          {[
            { label: "Applied", value: selected.applied },
            { label: kind === "rider" ? "Zone" : "Preferred store", value: selected.location || "—" },
            { label: "Identity", value: selected.verification || "—" },
            { label: kind === "rider" ? "Vehicle check" : "Shift preference", value: selected.detail || "—" },
            { label: "Reviewer", value: selected.reviewer || "—" },
            { label: "Status", value: selected.status.label },
          ].map(({ label, value }) => (
            <div key={label} className={styles.rvField}>
              <span className={styles.rvFieldLabel}>{label}</span>
              <span className={styles.rvFieldValue}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Face verification ── */}
      <div className={styles.rvSection}>
        <div className={styles.rvSectionTitle}>
          Face Verification
          <Badge
            label={verificationData?.faceVerificationStatus ?? "pending"}
            tone={faceVerified ? "green" : "amber"}
          />
        </div>
        {verifLoading ? (
          <div className={styles.rvMuted}>Loading…</div>
        ) : verificationData?.faceImageUrl ? (
          <a href={verificationData.faceImageUrl} target="_blank" rel="noreferrer" className={styles.rvFaceLink}>
            <img src={verificationData.faceImageUrl} alt="Face" className={styles.rvFaceThumb} />
            <span className={styles.rvFaceOverlay}><ExternalLink size={13} /> View full</span>
          </a>
        ) : (
          <div className={styles.rvMuted}>No face photo uploaded yet</div>
        )}
      </div>

      {/* ── KYC documents ── */}
      <div className={styles.rvSection}>
        <div className={styles.rvSectionTitle}>
          KYC Documents
          <span className={styles.rvDocCount}>
            {docs.filter((d) => normalizeStatus(d.status) === "approved").length} / {docs.length} approved
          </span>
        </div>
        {verifLoading ? (
          <div className={styles.rvMuted}>Loading documents…</div>
        ) : !docs.length ? (
          <div className={styles.rvMuted}>No documents uploaded yet</div>
        ) : (
          <div className={styles.rvDocList}>
            {docs.map((doc) => (
              <div key={doc._id} className={styles.rvDocRow}>
                {doc.url ? (
                  <a href={doc.url} target="_blank" rel="noreferrer" className={styles.rvDocThumbLink}>
                    <img src={doc.url} alt={doc.type} className={styles.rvDocThumb} />
                    <span className={styles.docThumbOverlay}><ExternalLink size={12} /></span>
                  </a>
                ) : (
                  <div className={styles.rvDocThumbPlaceholder}><FileText size={16} /></div>
                )}
                <div className={styles.rvDocInfo}>
                  <span className={styles.rvDocName}>
                    {DOC_LABELS[doc.type] ?? doc.type.toUpperCase()}
                    {doc.side ? ` (${doc.side === "front" ? "Front" : "Back"})` : ""}
                  </span>
                  <Badge label={doc.status} tone={statusTone(doc.status)} />
                </div>
                {doc.rejectionReason && (
                  <div className={styles.rvDocReject}>{doc.rejectionReason}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Manual verification checklist ── */}
      <div className={styles.rvSection}>
        <div className={styles.rvChecklistTitle}>
          Review Checklist
          <span className={styles.rvChecklistHint}>Tick all items to enable confirm</span>
        </div>
        <div className={styles.rvChecklist}>
          {REVIEW_CHECKS.map((label, i) => (
            <label key={label} className={styles.rvCheckRow} data-checked={checks[i]}>
              <input
                type="checkbox"
                className={styles.rvCheckbox}
                checked={checks[i]}
                onChange={() => toggle(i)}
              />
              <span className={styles.rvCheckLabel}>{label}</span>
              {checks[i] && <CheckCircle2 size={14} className={styles.rvCheckIcon} />}
            </label>
          ))}
        </div>
      </div>
    </Dialog>
  );
}

const REQUEST_ITEMS = [
  { key: "face_photo", label: "Face photo" },
  { key: "aadhar_front", label: "Aadhaar – Front side" },
  { key: "aadhar_back", label: "Aadhaar – Back side" },
  { key: "pan_front", label: "PAN Card – Front side" },
  { key: "pan_back", label: "PAN Card – Back side" },
  { key: "dl", label: "Driving Licence" },
  { key: "bank_details", label: "Bank account details" },
];

function RequestInfoModal({ open, onClose, pickerId, kind }: { open: boolean; onClose: () => void; pickerId: string; kind: WorkerKind }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const requestInfo = useRequestInformation(kind);
  const pushToast = useUiStore((s) => s.pushToast);

  function toggle(key: string) {
    setSelected((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
  }

  function handleConfirm() {
    requestInfo.mutate(
      { pickerId, items: selected, message },
      {
        onSuccess: () => { pushToast(`Re-upload requested — ${kind} notified`, "success"); onClose(); setSelected([]); setMessage(""); },
        onError: (err) => pushToast(`Couldn't send request: ${errorText(err)}`, "error"),
      },
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => { if (!v) onClose(); }}
      title="Request Information"
      description={`Select which items the ${kind} needs to re-upload. They will see this in their app.`}
      footer={
        <>
          <Button onClick={onClose} disabled={requestInfo.isPending}>Cancel</Button>
          <Button variant="primary" onClick={handleConfirm} disabled={selected.length === 0 || requestInfo.isPending} isLoading={requestInfo.isPending}>
            <MessageCircleQuestion size={14} /> Send Request
          </Button>
        </>
      }
    >
      <div className={styles.rvSection} style={{ marginTop: 0, paddingTop: 0, border: "none" }}>
        <div className={styles.rvChecklistTitle}>
          Items to re-upload
          <span className={styles.rvChecklistHint}>{selected.length} selected</span>
        </div>
        <div className={styles.rvChecklist}>
          {REQUEST_ITEMS.map(({ key, label }) => (
            <label key={key} className={styles.rvCheckRow} data-checked={selected.includes(key)}>
              <input type="checkbox" className={styles.rvCheckbox} checked={selected.includes(key)} onChange={() => toggle(key)} />
              <span className={styles.rvCheckLabel}>{label}</span>
              {selected.includes(key) && <CheckCircle2 size={14} className={styles.rvCheckIcon} />}
            </label>
          ))}
        </div>
      </div>
      <div className={styles.rvSection}>
        <div className={styles.rvSectionTitle}>Message to {kind} (optional)</div>
        <textarea
          className={styles.noteInput}
          placeholder="Explain what needs to be corrected or why the documents were rejected…"
          value={message}
          maxLength={500}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          style={{ marginTop: 0 }}
        />
      </div>
    </Dialog>
  );
}

function AssignReviewerModal({ open, onClose, selected, kind }: { open: boolean; onClose: () => void; selected: ApprovalApplication; kind: WorkerKind }) {
  const [picked, setPicked] = useState<string>("");
  const { data: reviewers, isLoading } = useAvailableReviewers(kind, open ? selected.id : undefined);
  const assignReviewer = useAssignReviewer(kind);
  const pushToast = useUiStore((s) => s.pushToast);

  function handleAssign() {
    if (!picked) return;
    const reviewer = reviewers?.find((r) => r.id === picked);
    assignReviewer.mutate(
      { id: selected.id, reviewer: picked },
      {
        onSuccess: () => { pushToast(`Assigned to ${reviewer?.name ?? picked}`, "success"); onClose(); },
        onError: (err) => pushToast(`Couldn't assign reviewer: ${err instanceof Error ? err.message : "request failed"}`, "error"),
      },
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => { if (!v) onClose(); }}
      title="Assign Reviewer"
      description={`Showing staff assigned to this picker's registered darkstore (${selected.location || "—"}).`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleAssign} disabled={!picked || assignReviewer.isPending} isLoading={assignReviewer.isPending}>
            <UserPlus size={14} /> Assign
          </Button>
        </>
      }
    >
      {isLoading ? (
        <div className={styles.rvMuted} style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 0" }}>
          <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Loading reviewers…
        </div>
      ) : !reviewers?.length ? (
        <div className={styles.rvMuted}>No staff found for this darkstore. Contact your admin.</div>
      ) : (
        <div className={styles.rvChecklist}>
          {reviewers.map((r) => (
            <label key={r.id} className={styles.rvCheckRow} data-checked={picked === r.id}>
              <input type="radio" className={styles.rvCheckbox} checked={picked === r.id} onChange={() => setPicked(r.id)} name="reviewer" />
              <div className={styles.rvCheckLabel}>
                <div style={{ fontWeight: 700 }}>{r.name}</div>
                <div style={{ fontSize: 11, color: "var(--mu)", marginTop: 1 }}>{r.email} · {r.role}</div>
              </div>
              {picked === r.id && <CheckCircle2 size={14} className={styles.rvCheckIcon} />}
            </label>
          ))}
        </div>
      )}
    </Dialog>
  );
}

const DOC_LABELS: Record<string, string> = {
  aadhar: "Aadhaar",
  pan: "PAN Card",
  dl: "Driving Licence",
  rc: "RC Book",
  ins: "Insurance",
};

function docLabel(type: string, side?: string): string {
  const base = DOC_LABELS[type] ?? type.toUpperCase();
  return side ? `${base} (${side === "front" ? "Front" : "Back"})` : base;
}

function statusTone(s: string): "green" | "red" | "amber" {
  const n = normalizeStatus(s);
  if (n === "approved") return "green";
  if (n === "rejected") return "red";
  return "amber";
}

function DocCard({ doc, pickerId, kind, canReview }: { doc: DocItem; pickerId: string; kind: WorkerKind; canReview: boolean }) {
  const [rejectReason, setRejectReason] = useState("");
  const [showReject, setShowReject] = useState(false);
  const review = useReviewDocument(kind, pickerId);
  const pushToast = useUiStore((s) => s.pushToast);

  function approve() {
    review.mutate(
      { docId: doc._id, action: "approve" },
      {
        onSuccess: () => pushToast(`${docLabel(doc.type, doc.side)} approved`, "success"),
        onError: () => pushToast("Couldn't update document", "error"),
      },
    );
  }

  function reject() {
    review.mutate(
      { docId: doc._id, action: "reject", rejectionReason: rejectReason || undefined },
      {
        onSuccess: () => { pushToast(`${docLabel(doc.type, doc.side)} rejected`, "success"); setShowReject(false); setRejectReason(""); },
        onError: () => pushToast("Couldn't update document", "error"),
      },
    );
  }

  return (
    <div className={styles.docCard}>
      <div className={styles.docCardTop}>
        <div className={styles.docThumbWrap}>
          {doc.url ? (
            <a href={doc.url} target="_blank" rel="noreferrer" className={styles.docThumbLink}>
              <img src={doc.url} alt={docLabel(doc.type, doc.side)} className={styles.docThumb} />
              <span className={styles.docThumbOverlay}><ExternalLink size={14} /></span>
            </a>
          ) : (
            <div className={styles.docThumbPlaceholder}><FileText size={22} /></div>
          )}
        </div>
        <div className={styles.docCardBody}>
          <div className={styles.docCardLabel}>{docLabel(doc.type, doc.side)}</div>
          <Badge label={doc.status} tone={statusTone(doc.status)} />
          {doc.rejectionReason && <div className={styles.docRejectionReason}>{doc.rejectionReason}</div>}
        </div>
      </div>
      {canReview ? (
      <div className={styles.docCardActions}>
        <button
          type="button"
          className={styles.docActionBtn}
          data-tone="green"
          disabled={normalizeStatus(doc.status) === "approved" || review.isPending}
          onClick={approve}
        >
          <CheckCircle2 size={12} /> Approve
        </button>
        <button
          type="button"
          className={styles.docActionBtn}
          data-tone="red"
          disabled={normalizeStatus(doc.status) === "rejected" || review.isPending}
          onClick={() => setShowReject((v) => !v)}
        >
          <XCircle size={12} /> Reject
        </button>
      </div>
      ) : null}
      {canReview && showReject && (
        <div className={styles.docRejectRow}>
          <input
            className={styles.docRejectInput}
            placeholder="Rejection reason (optional)"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <button type="button" className={styles.docActionBtn} data-tone="red" onClick={reject} disabled={review.isPending}>
            Confirm
          </button>
        </div>
      )}
    </div>
  );
}

export function ApprovalWorkspacePage({ kind }: { kind: WorkerKind }) {
  const { data: applications, isLoading, isError, refetch } = useApplications(kind);
  const [tab, setTab] = useState(TABS[0] as string);
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [note, setNote] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [requestInfoOpen, setRequestInfoOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const decide = useDecideApplication(kind);
  const assignReviewer = useAssignReviewer(kind);
  const pushToast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const labels = LABELS[kind];

  const sorted = useMemo(
    () => [...(applications ?? [])].sort((a, b) => {
      const aT = a.appliedAt ? new Date(a.appliedAt).getTime() : 0;
      const bT = b.appliedAt ? new Date(b.appliedAt).getTime() : 0;
      return bT - aT;
    }),
    [applications]
  );

  const filtered = useMemo(
    () => tab === "All"
      ? sorted
      : sorted.filter((a) => tabFor(a.status.label) === tab),
    [sorted, tab]
  );
  const selected = applications?.find((a) => a.id === (selectedId ?? filtered[0]?.id));
  const { data: verificationData, isLoading: verifLoading } = usePickerVerification(kind, selected?.id);
  const overrideFace = useOverrideFaceVerification(kind, selected?.id);
  const vehicleCheck = useUpdateVehicleCheck(kind, selected?.id);
  const { data: actionLogs } = useActionLogs(kind, selected?.id);

  if (isLoading) return <CardSkeleton />;
  if (isError || !applications) {
    return <ErrorState message="Couldn't load applications." onRetry={() => refetch()} />;
  }

  const needsReview = applications.filter((a) => tabFor(a.status.label) === "Needs review").length;
  const docsRequired = applications.filter((a) => tabFor(a.status.label) === "Documents required").length;
  const approvedCount = applications.filter((a) => tabFor(a.status.label) === "Approved").length;
  const rejectedCount = applications.filter((a) => tabFor(a.status.label) === "Rejected").length;
  const slaBreachedCount = applications.filter((a) => normalizeStatus(a.status.label) === "sla_breached").length;

  const canApprove = can(labels.moduleId, "approve");

  const allDocsApproved = (verificationData?.documents ?? []).length > 0 &&
    (verificationData?.documents ?? []).every((d) => normalizeStatus(d.status) === "approved");
  const faceVerified = verificationData?.faceVerificationStatus === "verified" ||
    verificationData?.faceVerificationStatus === "overridden_approved";
  const vehicleCheckPassed = verificationData?.vehicleCheckStatus === "approved" || selected?.detail === "Verified";

  const checks = selected
    ? [
        { label: "Face verification", passed: faceVerified },
        { label: "KYC documents", passed: allDocsApproved },
        ...(kind === "rider" ? [{ label: labels.detail, passed: vehicleCheckPassed }] : []),
      ]
    : [];
  const checksPassed = checks.filter((c) => c.passed).length;
  const totalChecks = checks.length;
  const allChecksPassed = totalChecks > 0 && checksPassed === totalChecks;

  // Normalise status label from both real backend (uppercase: ACTIVE, REJECTED…)
  // and mock (title-case: Approved, Rejected…) into simple flags.
  const sl = (selected?.status.label ?? "").toLowerCase().replace(/[\s-]/g, "_");
  const statusIs = {
    active:      sl === "active" || sl === "approved",
    rejected:    sl === "rejected",
    underReview: sl === "under_review",
    docsReq:     sl === "docs_required" || sl === "documents_required",
    suspended:   sl === "suspended",
  };
  const isFinal = statusIs.active || statusIs.rejected;

  const canReject = can(labels.moduleId, "reject");
  const canEdit = can(labels.moduleId, "edit");
  const workerLabel = kind === "rider" ? "Rider" : "Picker";

  function decideWith(decision: "Approve" | "Reject", text: string, done: () => void) {
    if (!selected) return;
    const applicant = selected.applicant;
    decide.mutate(
      { id: selected.id, decision, note: text },
      {
        onSuccess: () => {
          pushToast(
            decision === "Approve"
              ? `${applicant} approved — ${kind} notified and can start work`
              : `${applicant} rejected — reason sent to the ${kind}`,
            "success",
          );
          setNote("");
          done();
        },
        onError: (err) => pushToast(`Couldn't ${decision.toLowerCase()} ${applicant}: ${errorText(err)}`, "error"),
      }
    );
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip
        moduleId={labels.moduleId}
        kpis={[
          { value: String(needsReview), label: "Awaiting review", color: needsReview ? "var(--amber-tx)" : undefined },
          { value: String(docsRequired), label: "Documents required", color: docsRequired ? "var(--red-tx)" : undefined },
          { value: String(approvedCount), label: "Approved this week" },
          { value: String(rejectedCount), label: "Rejected" },
          { value: String(slaBreachedCount), label: "SLA breached", color: slaBreachedCount ? "var(--red-tx)" : undefined },
        ]}
      />

      <div className={styles.tabs}>
        {TABS.map((t) => {
          const count = t === "All"
            ? applications.length
            : applications.filter((a) => tabFor(a.status.label) === t).length;
          return (
            <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
              {t}
              {count > 0 && <span className={styles.tabCount}>{count}</span>}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`No applications in "${tab}"`} />
      ) : (
        <div className={styles.board}>
          <Card className={styles.queue}>
            <div className={styles.queueTitle}>Approval queue</div>
            {filtered.map((a) => (
              <button
                key={a.id}
                type="button"
                className={styles.queueRow}
                data-tone={a.status.tone}
                data-selected={a.id === selected?.id}
                onClick={() => {
                  setSelectedId(a.id);
                  setNote("");
                }}
              >
                <span className={styles.queueAvatar}>{initials(a.applicant)}</span>
                <div className={styles.queueBody}>
                  <div className={styles.queueTop}>
                    <span className={styles.queueName}>{a.applicant}</span>
                  </div>
                  <div className={styles.queueMeta}>
                    {a.id} · {a.applied}
                  </div>
                  <Badge label={a.status.label} tone={a.status.tone} />
                </div>
              </button>
            ))}
          </Card>

          {selected ? (
            <Card className={styles.detail}>
              <div className={styles.detailHeader}>
                <span className={styles.detailAvatar}>{initials(selected.applicant)}</span>
                <div className={styles.detailHeaderBody}>
                  <div className={styles.applicantName}>{selected.applicant}</div>
                  <div className={styles.applicantId}>{selected.id}</div>
                </div>
                <Badge label={selected.status.label} tone={selected.status.tone} />
              </div>

              <div className={styles.fields}>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Application</span>
                  <span className={styles.fieldValue}>{selected.id}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Applicant</span>
                  <span className={styles.fieldValue}>{selected.applicant}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Applied</span>
                  <span className={styles.fieldValue}>{selected.applied}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>{labels.location}</span>
                  <span className={styles.fieldValue}>{selected.location}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>{labels.verification}</span>
                  <span className={styles.fieldValue} data-warn={selected.verification !== "Verified"}>
                    {selected.verification}
                  </span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>{labels.detail}</span>
                  <span className={styles.fieldValue}>{selected.detail}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Reviewer</span>
                  <span className={styles.fieldValue}>{selected.reviewer}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Status</span>
                  <span className={styles.fieldValue}>{selected.status.label}</span>
                </div>
              </div>

              <div className={styles.verification}>
                <div className={styles.verificationHeader}>
                  <span>Verification</span>
                  <span className={styles.verificationCount} data-complete={checksPassed === totalChecks}>
                    {checksPassed} of {totalChecks} checks passed
                  </span>
                </div>
                <div className={styles.checklist}>
                  {checks.map((c) => (
                    <div key={c.label} className={styles.checkRow}>
                      {c.passed ? <CheckCircle2 size={14} className={styles.checkIconPass} /> : <XCircle size={14} className={styles.checkIconFail} />}
                      <span>{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Face Verification ── */}
              <div className={styles.docSection}>
                <div className={styles.docSectionHeader}>
                  <span>Face Verification</span>
                  <Badge
                    label={verificationData?.faceVerificationStatus ?? "pending"}
                    tone={faceVerified ? "green" : "amber"}
                  />
                </div>
                {verifLoading ? (
                  <div className={styles.docLoading}>Loading…</div>
                ) : (
                  <div className={styles.faceRow}>
                    {verificationData?.faceImageUrl ? (
                      <a href={verificationData.faceImageUrl} target="_blank" rel="noreferrer" className={styles.docThumbLink}>
                        <img src={verificationData.faceImageUrl} alt="Face" className={styles.faceThumb} />
                        <span className={styles.docThumbOverlay}><ExternalLink size={14} /></span>
                      </a>
                    ) : (
                      <div className={styles.docEmpty} style={{ flex: 1 }}>No selfie uploaded — override manually</div>
                    )}
                    <div className={styles.faceActions}>
                      <button
                        type="button"
                        className={styles.docActionBtn}
                        data-tone="green"
                        disabled={!canEdit || faceVerified || overrideFace.isPending}
                        onClick={() => overrideFace.mutate({ action: "approve" }, { onSuccess: () => pushToast("Face approved", "success"), onError: () => pushToast("Failed", "error") })}
                      >
                        <ShieldCheck size={12} /> Approve
                      </button>
                      <button
                        type="button"
                        className={styles.docActionBtn}
                        data-tone="red"
                        disabled={!canEdit || verificationData?.faceVerificationStatus === "overridden_rejected" || overrideFace.isPending}
                        onClick={() => overrideFace.mutate({ action: "reject" }, { onSuccess: () => pushToast("Face rejected", "success"), onError: () => pushToast("Failed", "error") })}
                      >
                        <ShieldX size={12} /> Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* ── Vehicle Check ── */}
              {kind === "rider" && (
                <div className={styles.docSection}>
                  <div className={styles.docSectionHeader}>
                    <span>Vehicle Check</span>
                    <Badge
                      label={verificationData?.vehicleCheckStatus ?? selected.detail ?? "pending"}
                      tone={vehicleCheckPassed ? "green" : "amber"}
                    />
                  </div>
                  <div className={styles.faceRow}>
                    <div className={styles.docEmpty} style={{ flex: 1 }}>
                      {selected.detail && selected.detail !== "Pending" && selected.detail !== "Verified"
                        ? selected.detail
                        : "Verify vehicle registration and insurance manually"}
                    </div>
                    <div className={styles.faceActions}>
                      <button
                        type="button"
                        className={styles.docActionBtn}
                        data-tone="green"
                        disabled={!canEdit || vehicleCheckPassed || vehicleCheck.isPending}
                        onClick={() => vehicleCheck.mutate({ action: "approve" }, { onSuccess: () => pushToast("Vehicle check approved", "success"), onError: () => pushToast("Failed", "error") })}
                      >
                        <ShieldCheck size={12} /> Approve
                      </button>
                      <button
                        type="button"
                        className={styles.docActionBtn}
                        data-tone="red"
                        disabled={!canEdit || verificationData?.vehicleCheckStatus === "rejected" || vehicleCheck.isPending}
                        onClick={() => vehicleCheck.mutate({ action: "reject" }, { onSuccess: () => pushToast("Vehicle check rejected", "success"), onError: () => pushToast("Failed", "error") })}
                      >
                        <ShieldX size={12} /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ── KYC Documents ── */}
              <div className={styles.docSection}>
                <div className={styles.docSectionHeader}>
                  <span>KYC Documents</span>
                  {verificationData && (
                    <span className={styles.docCount}>
                      {(verificationData.documents ?? []).filter((d) => normalizeStatus(d.status) === "approved").length} / {(verificationData.documents ?? []).length} approved
                    </span>
                  )}
                </div>
                {verifLoading ? (
                  <div className={styles.docLoading}>Loading documents…</div>
                ) : !verificationData?.documents?.length ? (
                  <div className={styles.docEmpty}>No documents uploaded yet</div>
                ) : (
                  <div className={styles.docGrid}>
                    {verificationData.documents.map((doc) => (
                      <DocCard key={doc._id} doc={doc} pickerId={selected.id} kind={kind} canReview={canEdit} />
                    ))}
                  </div>
                )}
              </div>

              {/* ── Requested Documents ── */}
              {statusIs.docsReq && (verificationData?.docsRequiredItems ?? []).length > 0 && (
                <div className={styles.docSection}>
                  <div className={styles.docSectionHeader}>
                    <span>Requested Documents</span>
                    <span className={styles.docCount} style={{ color: "var(--red-tx)" }}>
                      {(verificationData?.docsRequiredItems ?? []).length} requested
                    </span>
                  </div>
                  {verificationData?.docsRequiredMessage && (
                    <div className={styles.docEmpty} style={{ color: "var(--amber-tx)", marginBottom: 8 }}>
                      {verificationData.docsRequiredMessage}
                    </div>
                  )}
                  <div className={styles.rvChecklist}>
                    {(verificationData?.docsRequiredItems ?? []).map((key) => {
                      const item = REQUEST_ITEMS.find((r) => r.key === key);
                      return (
                        <div key={key} className={styles.rvCheckRow} style={{ cursor: "default", pointerEvents: "none" }}>
                          <span className={styles.rvCheckLabel}>{item?.label ?? key}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {selected.notes.length > 0 ? (
                <div className={styles.notes}>
                  {selected.notes.map((n, i) => (
                    <div key={i} className={styles.noteRow}>
                      {n}
                    </div>
                  ))}
                </div>
              ) : null}

              {actionLogs && actionLogs.length > 0 ? (
                <div className={styles.actionLogSection}>
                  <div className={styles.actionLogTitle}>Action history</div>
                  <div className={styles.actionLogList}>
                    {actionLogs.map((log: ActionLogEntry) => (
                      <div key={log.id} className={styles.actionLogRow}>
                        <span className={styles.actionLogBadge} data-action={log.action.toLowerCase()}>
                          {log.action.replace(/_/g, " ")}
                        </span>
                        <span className={styles.actionLogMeta}>
                          {log.details?.note ? ` — ${log.details.note}` : ""}
                          {log.details?.items && Array.isArray(log.details.items) && (log.details.items as string[]).length > 0
                            ? ` — ${(log.details.items as string[]).join(", ")}`
                            : ""}
                        </span>
                        <span className={styles.actionLogTime}>
                          {new Date(log.createdAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {can(labels.moduleId, "assign") ? (
                <div className={styles.assignRow}>
                  <span className={styles.fieldLabel}>Assign reviewer</span>
                  <Select
                    value={selected.reviewer}
                    onValueChange={(v) =>
                      assignReviewer.mutate(
                        { id: selected.id, reviewer: v },
                        { onSuccess: () => pushToast(`Assigned to ${v}`, "success") }
                      )
                    }
                    options={REVIEWERS_BY_KIND[kind].map((r) => ({ value: r, label: r }))}
                  />
                </div>
              ) : null}

              <textarea
                className={styles.noteInput}
                placeholder="Add a note for this decision (visible in the applicant's history)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
              />
            </Card>
          ) : null}

          {selected ? (
            <Card className={styles.decisionPanel}>
              <div className={styles.decisionTitle}>Decision</div>
              {isFinal ? (
                <div className={styles.decisionBanner} data-tone={statusIs.active ? "green" : "grey"}>
                  {statusIs.active
                    ? `${kind === "rider" ? "Rider" : "Picker"} is approved and active — no further action needed.`
                    : "This application has been rejected — no further action needed."}
                </div>
              ) : allChecksPassed ? (
                <div className={styles.decisionBanner} data-tone="green">
                  All checks passed — this applicant can be approved.
                </div>
              ) : (
                <div className={styles.decisionBanner} data-tone="amber">
                  {checksPassed} of {totalChecks} checks passed — approve documents before approving.
                </div>
              )}

              <Button
                variant="primary"
                onClick={() => setApproveOpen(true)}
                disabled={!canApprove || isFinal || !allChecksPassed || decide.isPending}
                title={!allChecksPassed && !isFinal ? "Approve every verification check first" : undefined}
                className={styles.decisionBtn}
              >
                <CheckCircle2 size={14} /> Approve {kind}
              </Button>
              <Button
                onClick={() => setReviewOpen(true)}
                disabled={!(statusIs.underReview ? canApprove : canEdit) || isFinal || decide.isPending}
                className={styles.decisionBtn}
              >
                <ClipboardCheck size={14} />
                {statusIs.underReview ? "Complete review" : "Start review"}
              </Button>
              <Button
                onClick={() => setRequestInfoOpen(true)}
                disabled={!canEdit || isFinal || decide.isPending}
                className={styles.decisionBtn}
              >
                <MessageCircleQuestion size={14} /> Request information
              </Button>
              {/* Approvals modules have no separate "assign" grant — editors assign reviewers, only while the application is open. */}
              {can(labels.moduleId, "edit") || can(labels.moduleId, "approve") ? (
                <Button
                  className={styles.decisionBtn}
                  onClick={() => setAssignOpen(true)}
                  disabled={isFinal}
                  title={isFinal ? "This application is already decided" : undefined}
                >
                  <UserPlus size={14} /> Assign reviewer
                </Button>
              ) : null}

              <div className={styles.dangerZone}>
                <div className={styles.dangerLabel}>Danger zone</div>
                <Button
                  variant="danger"
                  onClick={() => { setRejectReason(note.trim()); setRejectOpen(true); }}
                  disabled={!canReject || isFinal || decide.isPending}
                  className={styles.decisionBtn}
                >
                  <XCircle size={14} /> Reject application
                </Button>
                <p className={styles.dangerNote}>
                  Rejection requires a reason and is recorded permanently against the application.
                </p>
              </div>
            </Card>
          ) : null}
        </div>
      )}

      {selected && (
        <ConfirmDialog
          open={approveOpen}
          onOpenChange={(o) => { if (!o) setApproveOpen(false); }}
          title={`Approve ${selected.applicant}?`}
          description={`${workerLabel} account becomes active and the ${kind} is notified. ${checksPassed} of ${totalChecks} checks passed.`}
          confirmLabel={`Approve ${kind}`}
          isLoading={decide.isPending}
          confirmDisabled={!allChecksPassed}
          onConfirm={() => decideWith("Approve", note, () => setApproveOpen(false))}
        />
      )}

      {selected && (
        <ConfirmDialog
          open={rejectOpen}
          onOpenChange={(o) => { if (!o) setRejectOpen(false); }}
          title={`Reject ${selected.applicant}?`}
          description={`The ${kind} sees this reason in their app. Rejection is permanent for this application.`}
          confirmLabel="Reject application"
          cancelLabel="Back"
          tone="danger"
          isLoading={decide.isPending}
          confirmDisabled={rejectReason.trim().length < 3}
          onConfirm={() => decideWith("Reject", rejectReason.trim(), () => setRejectOpen(false))}
        >
          <textarea
            className={styles.noteInput}
            rows={3}
            maxLength={300}
            value={rejectReason}
            placeholder="Reason (at least 3 characters), e.g. Aadhaar name does not match PAN"
            aria-label="Rejection reason"
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </ConfirmDialog>
      )}

      {/* ── Request Information Modal ── */}
      {selected && (
        <RequestInfoModal
          open={requestInfoOpen}
          onClose={() => setRequestInfoOpen(false)}
          pickerId={selected.id}
          kind={kind}
        />
      )}

      {/* ── Assign Reviewer Modal ── */}
      {selected && (
        <AssignReviewerModal
          open={assignOpen}
          onClose={() => setAssignOpen(false)}
          selected={selected}
          kind={kind}
        />
      )}

      {/* ── Start / Complete Review Modal ── */}
      {selected && (
        <StartReviewModal
          open={reviewOpen}
          onClose={() => setReviewOpen(false)}
          mode={statusIs.underReview ? "complete" : "start"}
          onConfirm={() => {
            if (statusIs.underReview && (!canApprove || !allChecksPassed)) {
              pushToast(canApprove ? "Approve every verification check before approving" : "You don't have permission to approve", "error");
              return;
            }
            const decision = statusIs.underReview ? "Approve" : "Start review";
            const successMsg = statusIs.underReview
              ? `${selected.applicant} — approved`
              : `${selected.applicant} — review started`;
            const errorMsg = statusIs.underReview ? "Couldn't approve" : "Couldn't start review";
            decide.mutate(
              { id: selected.id, decision, note },
              {
                onSuccess: () => {
                  pushToast(successMsg, "success");
                  setReviewOpen(false);
                  setNote("");
                },
                onError: (err) => pushToast(`${errorMsg}: ${errorText(err)}`, "error"),
              },
            );
          }}
          isPending={decide.isPending}
          selected={selected}
          verificationData={verificationData}
          verifLoading={verifLoading}
          kind={kind}
        />
      )}
    </div>
  );
}
