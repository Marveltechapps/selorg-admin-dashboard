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
  AD_END_REASONS,
  AD_STATUS,
  AD_TYPES,
  STALL_STATUS,
  errorText,
  inr,
  stallNetworkApi,
  todayIst,
  type AdEndReason,
  type AdRow,
  type AdScope,
  type AdStatus,
  type AdType,
} from "@/modules/stallNetwork/api";
import { Field, KEY, Select, Tabs, useAreaOptions } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

const TABS: ["all" | AdStatus, string][] = [
  ["all", "All campaigns"],
  ["running", "Running"],
  ["scheduled", "Scheduled"],
  ["draft", "Draft"],
  ["ended", "Ended"],
];

interface Form {
  title: string;
  type: AdType | "";
  campaign: string;
  creative: string;
  scope: AdScope;
  areaIds: string[];
  stallIds: string[];
  startDate: string;
  endDate: string;
  budget: string;
}
const empty = (): Form => ({ title: "", type: "", campaign: "", creative: "", scope: "all", areaIds: [], stallIds: [], startDate: todayIst(), endDate: "", budget: "0" });

function validate(f: Form, isNew: boolean, status?: AdStatus): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  const today = todayIst();
  if (f.title.trim().length < 2) e.title = "Title must be at least 2 characters";
  if (!f.type) e.type = "Choose the ad type";
  if (f.campaign.trim().length < 2) e.campaign = "Campaign must be at least 2 characters";
  if (f.scope === "areas" && !f.areaIds.length) e.scope = "Pick at least one area";
  if (f.scope === "stalls" && !f.stallIds.length) e.scope = "Pick at least one stall";
  if (!f.startDate) e.startDate = "Start date is required";
  else if ((isNew || status !== "running") && f.startDate < today) e.startDate = "Start date can't be in the past";
  if (!f.endDate) e.endDate = "End date is required";
  else if (f.startDate && f.endDate < f.startDate) e.endDate = "End date must be on or after the start date";
  else if (f.endDate < today) e.endDate = "End date can't be in the past";
  const b = Number(f.budget);
  if (!Number.isInteger(b) || b < 0 || b > 1_000_000) e.budget = "Enter ₹0 – ₹10,00,000 in whole rupees";
  return e;
}

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export function StallAdsPage() {
  const qc = useQueryClient();
  const toast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const [tab, setTab] = useState<"all" | AdStatus>("all");
  const [q, setQ] = useState("");
  const [stallId, setStallId] = useState("");
  const deferredQ = useDeferredValue(q);
  const list = useQuery({ queryKey: [...KEY, "ads", tab, deferredQ], queryFn: () => stallNetworkApi.ads({ tab, q: deferredQ }), refetchInterval: 60_000 });

  const [editing, setEditing] = useState<AdRow | "new" | null>(null);
  const [form, setForm] = useState<Form>(empty);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState<AdRow | null>(null);
  const [ending, setEnding] = useState<AdRow | null>(null);
  const [endForm, setEndForm] = useState<{ reason: AdEndReason | ""; note: string }>({ reason: "", note: "" });
  const [deleting, setDeleting] = useState<AdRow | null>(null);

  const areas = useAreaOptions(editing !== null);
  const stalls = useQuery({ queryKey: [...KEY, "stall-options"], queryFn: () => stallNetworkApi.stallOptions(), enabled: editing !== null });

  const refresh = async (message: string) => {
    toast(message, "success");
    await qc.invalidateQueries({ queryKey: KEY });
  };
  const editingRow = editing && editing !== "new" ? editing : null;
  const errors = touched ? validate(form, editing === "new", editingRow?.status) : {};

  const save = useMutation({
    mutationFn: async () => {
      const body = {
        title: form.title.trim(),
        type: form.type as AdType,
        campaign: form.campaign.trim(),
        creative: form.creative.trim(),
        scope: form.scope,
        areaIds: form.scope === "areas" ? form.areaIds : [],
        stallIds: form.scope === "stalls" ? form.stallIds : [],
        startDate: form.startDate,
        endDate: form.endDate,
        budget: Number(form.budget),
      };
      if (!editingRow) return stallNetworkApi.createAd(body);
      const patch: Record<string, unknown> = {};
      for (const k of ["title", "type", "campaign", "creative", "scope", "startDate", "endDate", "budget"] as const) {
        if (body[k] !== editingRow[k]) patch[k] = body[k];
      }
      if (!sameSet(body.areaIds, editingRow.areaIds)) patch.areaIds = body.areaIds;
      if (!sameSet(body.stallIds, editingRow.stallIds)) patch.stallIds = body.stallIds;
      if (patch.scope) Object.assign(patch, { areaIds: body.areaIds, stallIds: body.stallIds });
      if (!Object.keys(patch).length) throw new Error("Nothing changed");
      return stallNetworkApi.updateAd(editingRow.id, { ...patch, updatedAt: editingRow.updatedAt });
    },
    onSuccess: async () => {
      const msg = editingRow ? `${form.title.trim()} updated` : `${form.title.trim()} saved as draft`;
      setEditing(null);
      await refresh(msg);
    },
    onError: (err) => setServerError(errorText(err)),
  });

  const publish = useMutation({
    mutationFn: () => stallNetworkApi.publishAd(publishing!.id),
    onSuccess: async (res) => {
      const msg = `${publishing?.title} published to ${res.stalls} stall${res.stalls === 1 ? "" : "s"}${res.notified ? ` · ${res.notified} manager(s) notified` : ""}`;
      setPublishing(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const end = useMutation({
    mutationFn: () => stallNetworkApi.endAd(ending!.id, { reason: endForm.reason as AdEndReason, note: endForm.note.trim() }),
    onSuccess: async () => {
      const msg = `${ending?.title} ended`;
      setEnding(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });
  const remove = useMutation({
    mutationFn: () => stallNetworkApi.deleteAd(deleting!.id),
    onSuccess: async () => {
      const msg = `${deleting?.title} deleted`;
      setDeleting(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const open = (row: AdRow | "new") => {
    setForm(
      row === "new"
        ? empty()
        : {
            title: row.title,
            type: row.type,
            campaign: row.campaign,
            creative: row.creative,
            scope: row.scope,
            areaIds: row.areaIds,
            stallIds: row.stallIds,
            startDate: row.startDate,
            endDate: row.endDate,
            budget: String(row.budget),
          },
    );
    setTouched(false);
    setServerError(null);
    setEditing(row);
  };
  const submit = () => {
    setTouched(true);
    setServerError(null);
    if (Object.keys(validate(form, editing === "new", editingRow?.status)).length) return;
    save.mutate();
  };
  const endError = !endForm.reason ? "Choose a reason" : endForm.note.trim().length < 5 ? "Add a note (at least 5 characters)" : null;

  const k = list.data?.kpis;
  const stallRows = list.data?.stalls ?? [];
  const adRows = (list.data?.rows ?? []).filter((a) => !stallId || (a.coveredStallIds ?? []).includes(stallId));
  const selectedStall = stallRows.find((s) => s.id === stallId);

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Advertisements</div>
          <div className={base.sub}>Live stalls from the directory, then the campaigns that run on them. A stall with no ad yet still appears here.</div>
        </div>
        {can("stall-ads", "create") ? (
          <Button variant="primary" onClick={() => open("new")}>
            Create ad
          </Button>
        ) : null}
      </div>

      <KpiStrip
        moduleId="stall-ads"
        kpis={[
          { label: "Running", value: String(k?.running ?? "—") },
          { label: "Scheduled", value: String(k?.scheduled ?? "—") },
          { label: "Drafts", value: String(k?.drafts ?? "—") },
          { label: "Stalls with live ads", value: String(k?.stallsCovered ?? "—") },
          { label: "Customers during live ads", value: String(k?.liveInteractions ?? "—") },
          { label: "Live budget", value: k ? inr(k.liveBudget) : "—" },
        ]}
      />

      <div className={base.cardTitle}>Container stalls</div>
      <div className={base.sub}>Select a stall to see only the ads that cover it. Planned and setup stalls are included.</div>
      <div className={`${base.tableWrap} ${styles.stallPick}`}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Stall</th>
              <th>Area</th>
              <th>Employee</th>
              <th>Status</th>
              <th>Ads</th>
              <th>Running</th>
              <th>Scheduled</th>
              <th>Drafts</th>
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={8}>
                  <div className={base.empty}>Loading stalls…</div>
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={8}>
                  <div className={base.empty}>{errorText(list.error, "Couldn't load stalls")}</div>
                </td>
              </tr>
            ) : !stallRows.length ? (
              <tr>
                <td colSpan={8}>
                  <div className={base.empty}>No container stalls yet. Create one in Stall Directory.</div>
                </td>
              </tr>
            ) : (
              stallRows.map((s) => (
                <tr key={s.id} data-selected={stallId === s.id || undefined} onClick={() => setStallId(stallId === s.id ? "" : s.id)}>
                  <td>
                    <div>{s.name}</div>
                    <div className={base.muted}>{s.code}</div>
                  </td>
                  <td>{s.areaName || <span className={base.muted}>—</span>}</td>
                  <td>{s.employeeName || <span className={base.muted}>—</span>}</td>
                  <td>
                    <Badge label={STALL_STATUS[s.status]?.label ?? s.status} tone={STALL_STATUS[s.status]?.tone ?? "grey"} />
                  </td>
                  <td className={styles.num}>{s.ads}</td>
                  <td className={styles.num}>{s.running}</td>
                  <td className={styles.num}>{s.scheduled}</td>
                  <td className={styles.num}>{s.drafts}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Tabs tabs={TABS} value={tab} onChange={setTab} counts={list.data?.tabCounts} />
      <div className={base.filters}>
        <div className={styles.search}>
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, campaign or code" aria-label="Search" />
        </div>
      </div>

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Advertisement</th>
              <th>Type</th>
              <th>Campaign</th>
              <th>Areas</th>
              <th>Stalls</th>
              <th>Window</th>
              <th>Customers</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>Loading ads…</div>
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>
                    {errorText(list.error, "Couldn't load ads")}{" "}
                    <Button size="sm" variant="ghost" onClick={() => list.refetch()}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : !adRows.length ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>
                    {selectedStall
                      ? `No ads cover ${selectedStall.name} in this view.`
                      : q || tab !== "all"
                        ? "No ads match this view."
                        : "No ads yet. Create one to start a campaign."}
                  </div>
                </td>
              </tr>
            ) : (
              adRows.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div>{a.title}</div>
                    <div className={base.muted}>
                      {a.code}
                      {a.creative ? ` · ${a.creative}` : ""}
                    </div>
                  </td>
                  <td>{AD_TYPES[a.type]}</td>
                  <td>
                    <div>{a.campaign}</div>
                    <div className={base.muted}>{inr(a.budget)}</div>
                  </td>
                  <td>{a.areas}</td>
                  <td className={styles.num} title={a.stallCodes.join(", ")}>
                    {a.stallCount}
                  </td>
                  <td className={styles.num}>
                    <div>{a.startDate}</div>
                    <div className={base.muted}>to {a.endDate}</div>
                  </td>
                  <td className={styles.num}>{a.status === "draft" || a.status === "scheduled" ? "—" : a.interactions}</td>
                  <td>
                    <Badge label={AD_STATUS[a.status].label} tone={AD_STATUS[a.status].tone} />
                    {a.endReason ? <div className={base.muted}>{AD_END_REASONS[a.endReason as AdEndReason] ?? a.endReason}</div> : null}
                  </td>
                  <td>
                    <div className={base.rowActions}>
                      {a.status !== "ended" && can("stall-ads", "edit") ? (
                        <Button size="sm" variant="secondary" onClick={() => open(a)}>
                          Edit
                        </Button>
                      ) : null}
                      {a.status === "draft" && can("stall-ads", "publish") ? (
                        <Button size="sm" variant="primary" onClick={() => setPublishing(a)}>
                          Publish
                        </Button>
                      ) : null}
                      {(a.status === "running" || a.status === "scheduled") && can("stall-ads", "edit") ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEndForm({ reason: "", note: "" });
                            setEnding(a);
                          }}
                        >
                          End
                        </Button>
                      ) : null}
                      {a.status !== "running" && can("stall-ads", "delete") ? (
                        <Button size="sm" variant="danger" onClick={() => setDeleting(a)}>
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
        title={editingRow ? `Edit ${editingRow.code}` : "Create ad"}
        description={editingRow?.status === "running" ? "This campaign is running — its start date is locked." : "New ads are saved as drafts until published."}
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
          <Field label="Title" error={errors.title} full>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={80} placeholder="Monsoon dairy hero" />
          </Field>
          <Field label="Type" error={errors.type}>
            <Select value={form.type} onChange={(type) => setForm({ ...form, type: type as AdType })} invalid={!!errors.type}>
              <option value="">Select a type</option>
              {Object.entries(AD_TYPES).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Campaign" error={errors.campaign}>
            <Input value={form.campaign} onChange={(e) => setForm({ ...form, campaign: e.target.value })} maxLength={60} placeholder="Monsoon 2026" />
          </Field>
          <Field label="Creative file or link (optional)" full>
            <Input value={form.creative} onChange={(e) => setForm({ ...form, creative: e.target.value })} maxLength={200} placeholder="banner-monsoon-hero.jpg" />
          </Field>
          <Field label="Runs at" error={errors.scope} full>
            <div className={base.toggleRow}>
              {(
                [
                  ["all", "All open stalls"],
                  ["areas", "Chosen areas"],
                  ["stalls", "Chosen stalls"],
                ] as const
              ).map(([v, l]) => (
                <button key={v} type="button" className={base.toggle} data-on={form.scope === v} onClick={() => setForm({ ...form, scope: v })}>
                  {l}
                </button>
              ))}
            </div>
          </Field>
          {form.scope === "areas" ? (
            <Field label={`Areas (${form.areaIds.length} chosen)`} full>
              <div className={styles.radioRow}>
                {(areas.data ?? [])
                  .filter((a) => a.status !== "inactive")
                  .map((a) => (
                    <label key={a.id}>
                      <input type="checkbox" checked={form.areaIds.includes(a.id)} onChange={() => setForm({ ...form, areaIds: toggle(form.areaIds, a.id) })} />
                      {a.name} ({a.code}) · {a.stalls.open} open stalls
                    </label>
                  ))}
                {areas.data && !areas.data.length ? <span className={base.muted}>No areas yet.</span> : null}
              </div>
            </Field>
          ) : null}
          {form.scope === "stalls" ? (
            <Field label={`Stalls (${form.stallIds.length} chosen)`} full>
              <div className={styles.radioRow}>
                {(stalls.data ?? []).map((s) => (
                  <label key={s.id}>
                    <input type="checkbox" checked={form.stallIds.includes(s.id)} onChange={() => setForm({ ...form, stallIds: toggle(form.stallIds, s.id) })} />
                    {s.name} ({s.code}){s.areaName ? ` · ${s.areaName}` : ""}
                    {s.status === "active" ? "" : ` · ${STALL_STATUS[s.status]?.label ?? s.status}`}
                  </label>
                ))}
                {stalls.data && !stalls.data.length ? <span className={base.muted}>No open stalls.</span> : null}
              </div>
            </Field>
          ) : null}
          <Field label="Starts" error={errors.startDate}>
            <Input
              type="date"
              value={form.startDate}
              min={editingRow?.status === "running" ? undefined : todayIst()}
              disabled={editingRow?.status === "running"}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </Field>
          <Field label="Ends" error={errors.endDate}>
            <Input type="date" value={form.endDate} min={form.startDate || todayIst()} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </Field>
          <Field label="Budget (₹)" error={errors.budget}>
            <Input type="number" min={0} step={500} value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
          </Field>
        </div>
      </Dialog>

      <ConfirmDialog
        open={publishing !== null}
        onOpenChange={(o) => !o && setPublishing(null)}
        title={`Publish ${publishing?.title ?? "ad"}?`}
        description={
          publishing
            ? `Runs ${publishing.startDate} to ${publishing.endDate} at ${publishing.stallCount} stall(s). Stall managers are emailed.`
            : undefined
        }
        confirmLabel="Publish"
        isLoading={publish.isPending}
        onConfirm={() => publish.mutate()}
      />

      <ConfirmDialog
        open={ending !== null}
        onOpenChange={(o) => !o && setEnding(null)}
        title={`End ${ending?.title ?? "campaign"}?`}
        description="The ad stops running immediately. Its results stay on record."
        confirmLabel="End campaign"
        tone="danger"
        isLoading={end.isPending}
        confirmDisabled={!!endError}
        onConfirm={() => end.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="Reason" full>
            <Select value={endForm.reason} onChange={(reason) => setEndForm({ ...endForm, reason: reason as AdEndReason })}>
              <option value="">Select a reason</option>
              {Object.entries(AD_END_REASONS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Note" full hint={endError ?? undefined}>
            <textarea className={base.textarea} value={endForm.note} onChange={(e) => setEndForm({ ...endForm, note: e.target.value })} maxLength={300} />
          </Field>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.title ?? "ad"}?`}
        description="The ad is removed from the list and search. Customer records at its stalls are not affected."
        confirmLabel="Delete ad"
        tone="danger"
        isLoading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
}
