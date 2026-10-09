import { useDeferredValue, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import {
  RULE_METRICS,
  RULE_STATUS,
  STALL_STATUS,
  errorText,
  inr,
  ruleCondition,
  stallNetworkApi,
  todayIst,
  type RuleInput,
  type RuleMetric,
  type RulePeriod,
  type RuleRow,
  type RuleStatus,
  type RuleType,
} from "@/modules/stallNetwork/api";
import { Field, KEY, Select, Tabs } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

const TABS: ["all" | RuleStatus, string][] = [
  ["all", "All rules"],
  ["active", "Active"],
  ["draft", "Drafts"],
  ["expired", "Expired"],
];

interface Form {
  name: string;
  metric: RuleMetric | "";
  type: RuleType;
  threshold: string;
  amount: string;
  period: RulePeriod;
  areaId: string;
  stallId: string;
  effectiveFrom: string;
  effectiveTo: string;
  changeNote: string;
}
const empty = (): Form => ({
  name: "",
  metric: "",
  type: "per_unit",
  threshold: "1",
  amount: "",
  period: "monthly",
  areaId: "",
  stallId: "",
  effectiveFrom: todayIst(),
  effectiveTo: "",
  changeNote: "",
});
const whole = (v: string, min: number, max: number) => /^\d+$/.test(v) && Number(v) >= min && Number(v) <= max;

function validate(f: Form, row: RuleRow | null): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  const today = todayIst();
  if (f.name.trim().length < 2) e.name = "Rule name must be at least 2 characters";
  if (!f.metric) e.metric = "Choose what the rule pays for";
  if (!whole(f.amount, 1, 50000)) e.amount = "Enter ₹1 – ₹50,000 in whole rupees";
  if (f.type === "threshold" && !whole(f.threshold, 1, 10000)) e.threshold = "Enter a whole number from 1";
  if (!f.effectiveFrom) e.effectiveFrom = "Start date is required";
  else if (row?.status === "active" && f.effectiveFrom !== row.effectiveFrom && f.effectiveFrom < today) e.effectiveFrom = "Can't move into the past";
  if (f.effectiveTo && f.effectiveTo < f.effectiveFrom) e.effectiveTo = "End must be on or after the start";
  else if (f.effectiveTo && f.effectiveTo !== (row?.effectiveTo ?? "") && f.effectiveTo < today) e.effectiveTo = "End date can't be in the past";
  return e;
}

export function StallIncentiveRulesPage() {
  const qc = useQueryClient();
  const toast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const [tab, setTab] = useState<"all" | RuleStatus>("all");
  const [q, setQ] = useState("");
  const deferredQ = useDeferredValue(q);
  const list = useQuery({ queryKey: [...KEY, "rules", tab, deferredQ], queryFn: () => stallNetworkApi.rules({ tab, q: deferredQ }), refetchInterval: 60_000 });

  const [editing, setEditing] = useState<RuleRow | "new" | null>(null);
  const [form, setForm] = useState<Form>(empty);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [activating, setActivating] = useState<RuleRow | null>(null);
  const [expiring, setExpiring] = useState<RuleRow | null>(null);
  const [expireNote, setExpireNote] = useState("");
  const [deleting, setDeleting] = useState<RuleRow | null>(null);
  const [historyOf, setHistoryOf] = useState<RuleRow | null>(null);
  const stallOptions = useQuery({ queryKey: [...KEY, "stall-options"], queryFn: () => stallNetworkApi.stallOptions(), enabled: editing !== null });
  const openStalls = stallOptions.data ?? [];

  const editingRow = editing && editing !== "new" ? editing : null;
  const errors = touched ? validate(form, editingRow) : {};
  const refresh = async (message: string) => {
    toast(message, "success");
    await qc.invalidateQueries({ queryKey: KEY });
  };

  const save = useMutation({
    mutationFn: async () => {
      const body: RuleInput = {
        name: form.name.trim(),
        metric: form.metric as RuleMetric,
        type: form.type,
        threshold: form.type === "per_unit" ? 1 : Number(form.threshold),
        amount: Number(form.amount),
        period: form.period,
        areaId: form.stallId ? (openStalls.find((s) => s.id === form.stallId)?.areaId ?? form.areaId) || null : null,
        stallId: form.stallId || null,
        effectiveFrom: form.effectiveFrom,
        effectiveTo: form.effectiveTo || null,
      };
      if (!editingRow) return stallNetworkApi.createRule(body);
      const patch: Record<string, unknown> = {};
      (Object.keys(body) as (keyof RuleInput)[]).forEach((k) => {
        if (body[k] !== editingRow[k]) patch[k] = body[k];
      });
      if (!Object.keys(patch).length) throw new Error("Nothing changed");
      return stallNetworkApi.updateRule(editingRow.id, { ...patch, changeNote: form.changeNote.trim() || undefined, updatedAt: editingRow.updatedAt });
    },
    onSuccess: async (rule) => {
      const msg = editingRow ? `${rule.name} updated${editingRow.status === "active" ? ` — now version ${rule.version}` : ""}` : `${rule.name} saved as draft`;
      setEditing(null);
      await refresh(msg);
    },
    onError: (err) => setServerError(errorText(err)),
  });
  const activate = useMutation({
    mutationFn: () => stallNetworkApi.activateRule(activating!.id),
    onSuccess: async () => {
      const msg = `${activating?.name} is now active`;
      setActivating(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const expire = useMutation({
    mutationFn: () => stallNetworkApi.expireRule(expiring!.id, { note: expireNote.trim() }),
    onSuccess: async () => {
      const msg = `${expiring?.name} expired`;
      setExpiring(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const remove = useMutation({
    mutationFn: () => stallNetworkApi.deleteRule(deleting!.id),
    onSuccess: async () => {
      const msg = `${deleting?.name} deleted`;
      setDeleting(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const open = (row: RuleRow | "new") => {
    setForm(
      row === "new"
        ? empty()
        : {
            name: row.name,
            metric: row.metric,
            type: row.type,
            threshold: String(row.threshold),
            amount: String(row.amount),
            period: row.period,
            areaId: row.areaId ?? "",
            stallId: row.stallId ?? "",
            effectiveFrom: row.effectiveFrom,
            effectiveTo: row.effectiveTo ?? "",
            changeNote: "",
          },
    );
    setTouched(false);
    setServerError(null);
    setEditing(row);
  };
  const submit = () => {
    setTouched(true);
    setServerError(null);
    if (Object.keys(validate(form, editingRow)).length) return;
    save.mutate();
  };

  const k = list.data?.kpis;
  const ruleRows = list.data?.rows ?? [];
  const preview = form.metric && whole(form.amount, 1, 50000) ? ruleCondition({ ...form, metric: form.metric, amount: Number(form.amount), threshold: Number(form.threshold) || 1 }) : null;

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Incentive rules</div>
          <div className={base.sub}>How stall employees earn on top of their fixed salary. A rule can cover every stall, or one stall such as a planned site. Rules start as drafts.</div>
        </div>
        {can("stall-incentives", "create") ? (
          <Button variant="primary" onClick={() => open("new")}>
            Create rule
          </Button>
        ) : null}
      </div>

      <KpiStrip
        moduleId="stall-incentives"
        kpis={[
          { label: "Active rules", value: String(k?.active ?? "—") },
          { label: "Drafts", value: String(k?.drafts ?? "—") },
          { label: "Area-specific", value: String(k?.areaSpecific ?? "—") },
          { label: "Expired", value: String(k?.expired ?? "—") },
          { label: "Employees earning (month)", value: String(k?.employeesEarning ?? "—") },
          { label: "Incentives this month", value: k ? inr(k.monthToDatePayout) : "—" },
        ]}
      />

      <Tabs tabs={TABS} value={tab} onChange={setTab} counts={list.data?.tabCounts} />
      <div className={base.filters}>
        <div className={styles.search}>
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search rule name or code" aria-label="Search" />
        </div>
      </div>

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Rule</th>
              <th>Pays for</th>
              <th>Reward</th>
              <th>Scope</th>
              <th>Effective</th>
              <th>This month</th>
              <th>Version</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>Loading rules…</div>
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>
                    {errorText(list.error, "Couldn't load rules")}{" "}
                    <Button size="sm" variant="ghost" onClick={() => list.refetch()}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : !ruleRows.length ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>{q || tab !== "all" ? "No rules match this view." : "No incentive rules yet."}</div>
                </td>
              </tr>
            ) : (
              ruleRows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div>{r.name}</div>
                    <div className={base.muted}>{r.code}</div>
                  </td>
                  <td>{RULE_METRICS[r.metric].label}</td>
                  <td>{ruleCondition(r)}</td>
                  <td>{r.stallName || r.areaName}</td>
                  <td className={styles.num}>
                    <div>{r.effectiveFrom}</div>
                    <div className={base.muted}>{r.effectiveTo ? `to ${r.effectiveTo}` : "no end date"}</div>
                  </td>
                  <td className={styles.num}>
                    {r.status === "active" ? (
                      <>
                        <div>{inr(r.monthToDate.payout)}</div>
                        <div className={base.muted}>
                          {r.monthToDate.units} {RULE_METRICS[r.metric].unit}
                          {r.monthToDate.units === 1 ? "" : "s"} · {r.monthToDate.employees} employee(s)
                        </div>
                      </>
                    ) : (
                      <span className={base.muted}>—</span>
                    )}
                  </td>
                  <td className={styles.num}>
                    {r.history.length ? (
                      <Button size="sm" variant="ghost" onClick={() => setHistoryOf(r)}>
                        v{r.version}
                      </Button>
                    ) : (
                      `v${r.version}`
                    )}
                  </td>
                  <td>
                    <Badge label={RULE_STATUS[r.status].label} tone={RULE_STATUS[r.status].tone} />
                  </td>
                  <td>
                    <div className={base.rowActions}>
                      {r.status !== "expired" && can("stall-incentives", "edit") ? (
                        <Button size="sm" variant="secondary" onClick={() => open(r)}>
                          Edit
                        </Button>
                      ) : null}
                      {r.status === "draft" && can("stall-incentives", "approve") ? (
                        <Button size="sm" variant="primary" onClick={() => setActivating(r)}>
                          Activate
                        </Button>
                      ) : null}
                      {r.status === "active" && can("stall-incentives", "edit") ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setExpireNote("");
                            setExpiring(r);
                          }}
                        >
                          Expire
                        </Button>
                      ) : null}
                      {r.status !== "active" && can("stall-incentives", "delete") ? (
                        <Button size="sm" variant="danger" onClick={() => setDeleting(r)}>
                          Delete
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog
        open={editing !== null}
        onOpenChange={(o) => !o && !save.isPending && setEditing(null)}
        title={editingRow ? `Edit ${editingRow.code}` : "Create rule"}
        description={editingRow?.status === "active" ? `Saving creates version ${editingRow.version + 1}; the old values stay in history.` : "New rules are saved as drafts until activated."}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} isLoading={save.isPending}>
              {editingRow ? "Save changes" : "Save draft"}
            </Button>
          </>
        }
      >
        {serverError ? <div className={styles.banner}>{serverError}</div> : null}
        <div className={styles.formGrid}>
          <Field label="Rule name" error={errors.name} full>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} placeholder="First order bonus" />
          </Field>
          <Field label="Pays for" error={errors.metric}>
            <Select value={form.metric} onChange={(metric) => setForm({ ...form, metric: metric as RuleMetric })} invalid={!!errors.metric}>
              <option value="">Select a metric</option>
              {Object.entries(RULE_METRICS).map(([v, m]) => (
                <option key={v} value={v}>
                  {m.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Reward type">
            <Select value={form.type} onChange={(type) => setForm({ ...form, type: type as RuleType })}>
              <option value="per_unit">Per unit</option>
              <option value="threshold">Bonus at a threshold</option>
            </Select>
          </Field>
          <Field label="Reward (₹)" error={errors.amount}>
            <Input type="number" min={1} max={50000} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </Field>
          {form.type === "threshold" ? (
            <>
              <Field label="Threshold" error={errors.threshold}>
                <Input type="number" min={1} value={form.threshold} onChange={(e) => setForm({ ...form, threshold: e.target.value })} />
              </Field>
              <Field label="Counted per">
                <Select value={form.period} onChange={(period) => setForm({ ...form, period: period as RulePeriod })}>
                  <option value="daily">Day</option>
                  <option value="monthly">Month</option>
                </Select>
              </Field>
            </>
          ) : null}
          <Field label="Stall" full>
            <Select
              value={form.stallId}
              onChange={(id) => {
                const stall = openStalls.find((s) => s.id === id);
                setForm({ ...form, stallId: id, areaId: stall?.areaId ?? "" });
              }}
            >
              <option value="">{stallOptions.isLoading ? "Loading stalls…" : "All stalls"}</option>
              {form.stallId && !openStalls.some((s) => s.id === form.stallId) ? (
                <option value={form.stallId}>{editingRow?.stallName || "Selected stall"}</option>
              ) : null}
              {openStalls.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code}){s.areaName ? ` · ${s.areaName}` : ""}
                  {s.status === "active" ? "" : ` · ${STALL_STATUS[s.status]?.label ?? s.status}`}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Effective from" error={errors.effectiveFrom}>
            <Input type="date" value={form.effectiveFrom} onChange={(e) => setForm({ ...form, effectiveFrom: e.target.value })} />
          </Field>
          <Field label="Effective until (optional)" error={errors.effectiveTo}>
            <Input type="date" min={form.effectiveFrom} value={form.effectiveTo} onChange={(e) => setForm({ ...form, effectiveTo: e.target.value })} />
          </Field>
          {editingRow?.status === "active" ? (
            <Field label="Reason for change (optional)" full>
              <Input value={form.changeNote} onChange={(e) => setForm({ ...form, changeNote: e.target.value })} maxLength={300} placeholder="e.g. Festive boost" />
            </Field>
          ) : null}
          {preview ? <div className={`${styles.full} ${styles.hint}`}>Employees earn {preview}.</div> : null}
        </div>
      </Dialog>

      <ConfirmDialog
        open={activating !== null}
        onOpenChange={(o) => !o && setActivating(null)}
        title={`Activate ${activating?.name ?? "rule"}?`}
        description={activating ? `Employees${activating.stallName ? ` at ${activating.stallName}` : ""} start earning ${ruleCondition(activating)} from ${activating.effectiveFrom}.` : undefined}
        confirmLabel="Activate"
        isLoading={activate.isPending}
        onConfirm={() => activate.mutate()}
      />

      <ConfirmDialog
        open={expiring !== null}
        onOpenChange={(o) => !o && setExpiring(null)}
        title={`Expire ${expiring?.name ?? "rule"}?`}
        description="The rule stops counting from today. Earnings already accrued are kept."
        confirmLabel="Expire rule"
        tone="danger"
        isLoading={expire.isPending}
        confirmDisabled={expireNote.trim().length < 5}
        onConfirm={() => expire.mutate()}
      >
        <Field label="Note" hint={expireNote.trim().length < 5 ? "Add a note (at least 5 characters)" : undefined}>
          <textarea className={base.textarea} value={expireNote} onChange={(e) => setExpireNote(e.target.value)} maxLength={300} />
        </Field>
      </ConfirmDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.name ?? "rule"}?`}
        description="The rule is removed from the list and search. Only drafts and expired rules can be deleted."
        confirmLabel="Delete rule"
        tone="danger"
        isLoading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />

      <Dialog open={historyOf !== null} onOpenChange={(o) => !o && setHistoryOf(null)} title={`${historyOf?.code ?? ""} version history`}>
        <div className={base.tableWrap}>
          <table className={base.table}>
            <thead>
              <tr>
                <th>Version</th>
                <th>Reward</th>
                <th>Effective</th>
                <th>Replaced by</th>
              </tr>
            </thead>
            <tbody>
              {historyOf ? (
                <tr>
                  <td>v{historyOf.version} (current)</td>
                  <td>{ruleCondition(historyOf)}</td>
                  <td>{historyOf.effectiveFrom}</td>
                  <td>—</td>
                </tr>
              ) : null}
              {(historyOf?.history ?? []).map((h) => {
                const snap = { ...historyOf!, ...h.snapshot } as RuleRow;
                return (
                  <tr key={h.version}>
                    <td>v{h.version}</td>
                    <td>{ruleCondition(snap)}</td>
                    <td>{snap.effectiveFrom}</td>
                    <td>
                      <div>{h.changedBy}</div>
                      <div className={base.muted}>
                        {new Date(h.changedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                        {h.note ? ` · ${h.note}` : ""}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Dialog>
    </div>
  );
}
