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
  SAMPLE_SOURCES,
  SAMPLE_STATUS,
  STALL_STATUS,
  errorText,
  stallNetworkApi,
  todayIst,
  type SampleRow,
  type SampleSource,
  type SampleStatus,
} from "@/modules/stallNetwork/api";
import { Field, KEY, Select, Tabs, useAreaOptions } from "@/modules/stallNetwork/parts";
import base from "@/modules/stallManager/stall.module.css";
import styles from "@/modules/stallNetwork/network.module.css";

const TABS: ["all" | SampleStatus, string][] = [
  ["all", "All allocations"],
  ["active", "Distributing"],
  ["exhausted", "Exhausted"],
  ["reconciled", "Reconciled"],
];
const isWhole = (v: string, min: number, max: number) => /^\d+$/.test(v) && Number(v) >= min && Number(v) <= max;

export function StallSamplesPage() {
  const qc = useQueryClient();
  const toast = useUiStore((s) => s.pushToast);
  const { can } = usePermission();
  const [tab, setTab] = useState<"all" | SampleStatus>("all");
  const [q, setQ] = useState("");
  const [areaId, setAreaId] = useState("");
  const [stallId, setStallId] = useState("");
  const deferredQ = useDeferredValue(q);
  const areas = useAreaOptions();
  const list = useQuery({
    queryKey: [...KEY, "samples", tab, deferredQ, areaId],
    queryFn: () => stallNetworkApi.samples({ tab, q: deferredQ, areaId }),
    refetchInterval: 60_000,
  });

  const [issuing, setIssuing] = useState(false);
  const [issue, setIssue] = useState({ productQuery: "", productId: "", stallId: "", qty: "", source: "" as SampleSource | "", note: "" });
  const [issueTouched, setIssueTouched] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);
  const productQ = useDeferredValue(issue.productQuery);
  const products = useQuery({ queryKey: [...KEY, "product-options", productQ], queryFn: () => stallNetworkApi.productOptions(productQ), enabled: issuing });
  const stalls = useQuery({ queryKey: [...KEY, "stall-options"], queryFn: () => stallNetworkApi.stallOptions(), enabled: issuing });
  const openStalls = stalls.data ?? [];

  const [distributing, setDistributing] = useState<SampleRow | null>(null);
  const [dist, setDist] = useState({ qty: "", date: todayIst(), interactions: "", note: "" });
  const [reconciling, setReconciling] = useState<SampleRow | null>(null);
  const [rec, setRec] = useState({ returned: "", wastage: "", note: "" });

  const refresh = async (message: string) => {
    toast(message, "success");
    await qc.invalidateQueries({ queryKey: KEY });
  };

  const issueErrors: Record<string, string> = {};
  if (issueTouched) {
    if (!issue.productId) issueErrors.productId = "Choose a product";
    if (!issue.stallId) issueErrors.stallId = "Choose a stall";
    else if (openStalls.find((s) => s.id === issue.stallId)?.status !== "active") issueErrors.stallId = "Activate this stall in Stall Directory before issuing samples";
    if (!isWhole(issue.qty, 1, 1000)) issueErrors.qty = "Enter 1 to 1,000 units";
    if (!issue.source) issueErrors.source = "Choose where the stock comes from";
  }
  const doIssue = useMutation({
    mutationFn: () =>
      stallNetworkApi.issueSamples({
        productId: issue.productId,
        stallId: issue.stallId,
        qty: Number(issue.qty),
        source: issue.source as SampleSource,
        note: issue.note.trim() || undefined,
      }),
    onSuccess: async () => {
      const product = products.data?.find((p) => p.id === issue.productId);
      const stall = openStalls.find((s) => s.id === issue.stallId);
      setIssuing(false);
      setTab("all");
      await refresh(`${issue.qty} × ${product?.name ?? "samples"} issued to ${stall?.name ?? "the stall"}`);
    },
    onError: (err) => setIssueError(errorText(err)),
  });

  const distError = !distributing
    ? null
    : !isWhole(dist.qty, 1, distributing.remaining)
      ? `Enter 1 to ${distributing.remaining} units`
      : !dist.date || dist.date > todayIst() || dist.date < distributing.issuedOn
        ? `Date must be between ${distributing.issuedOn} and today`
        : dist.interactions && !isWhole(dist.interactions, 0, 100000)
          ? "Customers reached must be a whole number"
          : null;
  const doDist = useMutation({
    mutationFn: () =>
      stallNetworkApi.recordDistribution(distributing!.id, {
        qty: Number(dist.qty),
        date: dist.date,
        interactions: Number(dist.interactions || 0),
        note: dist.note.trim() || undefined,
      }),
    onSuccess: async () => {
      const msg = `${dist.qty} unit(s) of ${distributing?.product.name} recorded at ${distributing?.stall.name}`;
      setDistributing(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const recTotal = reconciling ? reconciling.distributed + Number(rec.returned || 0) + Number(rec.wastage || 0) : 0;
  const recError = !reconciling
    ? null
    : (rec.returned && !/^\d+$/.test(rec.returned)) || (rec.wastage && !/^\d+$/.test(rec.wastage))
      ? "Use whole numbers"
      : recTotal !== reconciling.allocated
        ? `Accounts for ${recTotal} of ${reconciling.allocated} units`
        : rec.note.trim().length < 5
          ? "Add a note (at least 5 characters)"
          : null;
  const doRec = useMutation({
    mutationFn: () => stallNetworkApi.reconcileSamples(reconciling!.id, { returned: Number(rec.returned || 0), wastage: Number(rec.wastage || 0), note: rec.note.trim() }),
    onSuccess: async () => {
      const msg = `${reconciling?.code} reconciled`;
      setReconciling(null);
      await refresh(msg);
    },
    onError: (err) => toast(errorText(err), "error"),
  });

  const k = list.data?.kpis;
  const canEdit = can("stall-samples", "edit");
  const canCreate = can("stall-samples", "create");
  const selectedStall = openStalls.find((s) => s.id === issue.stallId);
  const stallRows = list.data?.stalls ?? [];
  const sampleRows = (list.data?.rows ?? []).filter((s) => !stallId || s.stall.id === stallId);
  const pickedStall = stallRows.find((s) => s.id === stallId);
  const setArea = (next: string) => {
    setAreaId(next);
    setStallId("");
  };

  return (
    <div className={base.page}>
      <div className={base.intro}>
        <div>
          <div className={base.title}>Product samples</div>
          <div className={base.sub}>Live stalls from the directory, then the sample batches issued to them. A stall with no samples yet still appears here.</div>
        </div>
        {canCreate ? (
          <Button
            variant="primary"
            onClick={() => {
              setIssue({ productQuery: "", productId: "", stallId: "", qty: "", source: "", note: "" });
              setIssueTouched(false);
              setIssueError(null);
              setIssuing(true);
            }}
          >
            Issue samples
          </Button>
        ) : null}
      </div>

      <KpiStrip
        moduleId="stall-samples"
        kpis={[
          { label: "Active allocations", value: String(k?.activeAllocations ?? "—") },
          { label: "Units at stalls", value: String(k?.unitsAtStalls ?? "—") },
          { label: "Handed out today", value: String(k?.distributedToday ?? "—") },
          { label: "Handed out (all time)", value: String(k?.distributedTotal ?? "—") },
          { label: "Customers reached", value: String(k?.customersReached ?? "—") },
          { label: "Exhausted", value: String(k?.exhausted ?? "—"), color: k?.exhausted ? "var(--amber-tx)" : undefined },
        ]}
      />

      <div className={base.cardTitle}>Container stalls</div>
      <div className={base.sub}>Select a stall to see only its sample batches. Planned and setup stalls are included.</div>
      <div className={`${base.tableWrap} ${styles.stallPick}`}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Stall</th>
              <th>Area</th>
              <th>Employee</th>
              <th>Status</th>
              <th>Batches</th>
              <th>Open</th>
              <th>Units left</th>
              <th>Handed out</th>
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
                  <div className={base.empty}>{areaId ? "No container stalls in this area." : "No container stalls yet. Create one in Stall Directory."}</div>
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
                  <td className={styles.num}>{s.allocations}</td>
                  <td className={styles.num}>{s.active}</td>
                  <td className={styles.num}>{s.remaining}</td>
                  <td className={styles.num}>{s.distributed}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Tabs tabs={TABS} value={tab} onChange={setTab} counts={list.data?.tabCounts} />
      <div className={base.filters}>
        <div className={styles.search}>
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search product, SKU, stall or code" aria-label="Search" />
        </div>
        <Select value={areaId} onChange={setArea}>
          <option value="">All areas</option>
          {(areas.data ?? []).map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} ({a.code})
            </option>
          ))}
        </Select>
      </div>

      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Allocation</th>
              <th>Product</th>
              <th>Stall</th>
              <th>Employee</th>
              <th>Allocated</th>
              <th>Handed out</th>
              <th>Remaining</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>Loading samples…</div>
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>
                    {errorText(list.error, "Couldn't load samples")}{" "}
                    <Button size="sm" variant="ghost" onClick={() => list.refetch()}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : !sampleRows.length ? (
              <tr>
                <td colSpan={9}>
                  <div className={base.empty}>
                    {pickedStall
                      ? `No samples issued to ${pickedStall.name} in this view.`
                      : q || areaId || tab !== "all"
                        ? "No allocations match this view."
                        : "No samples issued yet."}
                  </div>
                </td>
              </tr>
            ) : (
              sampleRows.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div>{s.code}</div>
                    <div className={base.muted}>
                      {s.issuedOn} · {SAMPLE_SOURCES[s.source]}
                    </div>
                  </td>
                  <td>
                    <div>{s.product.name}</div>
                    <div className={base.muted}>{s.product.sku}</div>
                  </td>
                  <td>
                    <div>{s.stall.name}</div>
                    <div className={base.muted}>{s.areaName || s.stall.code}</div>
                  </td>
                  <td>{s.employeeName || <span className={base.muted}>—</span>}</td>
                  <td className={styles.num}>{s.allocated}</td>
                  <td className={styles.num}>
                    <div>{s.distributed}</div>
                    {s.lastDistribution ? (
                      <div className={base.muted}>
                        last {s.lastDistribution.qty} on {s.lastDistribution.date}
                      </div>
                    ) : null}
                  </td>
                  <td className={styles.num}>
                    {s.status === "reconciled" ? (
                      <span className={base.muted}>
                        {s.returned} returned · {s.wastage} wasted
                      </span>
                    ) : (
                      s.remaining
                    )}
                  </td>
                  <td>
                    <Badge label={SAMPLE_STATUS[s.status].label} tone={SAMPLE_STATUS[s.status].tone} />
                  </td>
                  <td>
                    <div className={base.rowActions}>
                      {s.status === "active" && canCreate ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setDist({ qty: "", date: todayIst(), interactions: "", note: "" });
                            setDistributing(s);
                          }}
                        >
                          Record distribution
                        </Button>
                      ) : null}
                      {s.status !== "reconciled" && canEdit ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setRec({ returned: s.status === "active" ? String(s.remaining) : "0", wastage: "0", note: "" });
                            setReconciling(s);
                          }}
                        >
                          Reconcile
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
        open={issuing}
        onOpenChange={(o) => !o && !doIssue.isPending && setIssuing(false)}
        title="Issue samples"
        description="Give a stall a batch of free units to hand out. One open batch per product per stall."
        footer={
          <>
            <Button variant="ghost" onClick={() => setIssuing(false)} disabled={doIssue.isPending}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isLoading={doIssue.isPending}
              onClick={() => {
                setIssueTouched(true);
                setIssueError(null);
                const stallReady = openStalls.find((s) => s.id === issue.stallId)?.status === "active";
                const ok = issue.productId && stallReady && isWhole(issue.qty, 1, 1000) && issue.source;
                if (ok) doIssue.mutate();
              }}
            >
              Issue samples
            </Button>
          </>
        }
      >
        {issueError ? <div className={styles.banner}>{issueError}</div> : null}
        <div className={styles.formGrid}>
          <Field label="Find product" full>
            <Input value={issue.productQuery} onChange={(e) => setIssue({ ...issue, productQuery: e.target.value, productId: "" })} placeholder="Type a product name or SKU" />
          </Field>
          <Field label="Product" error={issueErrors.productId} full>
            <Select value={issue.productId} onChange={(productId) => setIssue({ ...issue, productId })} invalid={!!issueErrors.productId}>
              <option value="">{products.isLoading ? "Searching…" : products.data?.length ? "Select a product" : "No active products match"}</option>
              {(products.data ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {p.sku ? ` · ${p.sku}` : ""}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Stall"
            error={issueErrors.stallId}
            hint={
              selectedStall
                ? `Employee: ${selectedStall.employeeName ?? "none assigned"}${selectedStall.status === "active" ? "" : ` · ${STALL_STATUS[selectedStall.status]?.label ?? selectedStall.status}`}`
                : undefined
            }
            full
          >
            <Select value={issue.stallId} onChange={(id) => setIssue({ ...issue, stallId: id })} invalid={!!issueErrors.stallId}>
              <option value="">{stalls.isLoading ? "Loading stalls…" : "Select a stall"}</option>
              {openStalls.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code}){s.areaName ? ` · ${s.areaName}` : ""}
                  {s.status === "active" ? "" : ` · ${STALL_STATUS[s.status]?.label ?? s.status}`}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Units" error={issueErrors.qty}>
            <Input type="number" min={1} max={1000} value={issue.qty} onChange={(e) => setIssue({ ...issue, qty: e.target.value })} />
          </Field>
          <Field label="Stock from" error={issueErrors.source}>
            <Select value={issue.source} onChange={(source) => setIssue({ ...issue, source: source as SampleSource })} invalid={!!issueErrors.source}>
              <option value="">Select a source</option>
              {Object.entries(SAMPLE_SOURCES).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Note (optional)" full>
            <textarea className={base.textarea} value={issue.note} onChange={(e) => setIssue({ ...issue, note: e.target.value })} maxLength={300} />
          </Field>
        </div>
      </Dialog>

      <ConfirmDialog
        open={distributing !== null}
        onOpenChange={(o) => !o && setDistributing(null)}
        title={`Record distribution · ${distributing?.code ?? ""}`}
        description={distributing ? `${distributing.product.name} at ${distributing.stall.name} — ${distributing.remaining} unit(s) left.` : undefined}
        confirmLabel="Record"
        isLoading={doDist.isPending}
        confirmDisabled={!!distError}
        onConfirm={() => doDist.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="Units handed out">
            <Input type="number" min={1} max={distributing?.remaining} value={dist.qty} onChange={(e) => setDist({ ...dist, qty: e.target.value })} />
          </Field>
          <Field label="Date">
            <Input type="date" min={distributing?.issuedOn} max={todayIst()} value={dist.date} onChange={(e) => setDist({ ...dist, date: e.target.value })} />
          </Field>
          <Field label="Customers reached (optional)" full>
            <Input type="number" min={0} value={dist.interactions} onChange={(e) => setDist({ ...dist, interactions: e.target.value })} />
          </Field>
          <Field label="Note (optional)" full hint={distError ?? undefined}>
            <Input value={dist.note} onChange={(e) => setDist({ ...dist, note: e.target.value })} maxLength={300} />
          </Field>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={reconciling !== null}
        onOpenChange={(o) => !o && setReconciling(null)}
        title={`Reconcile ${reconciling?.code ?? ""}`}
        description={reconciling ? `${reconciling.allocated} issued, ${reconciling.distributed} handed out. Account for the rest to close the batch.` : undefined}
        confirmLabel="Reconcile"
        isLoading={doRec.isPending}
        confirmDisabled={!!recError}
        onConfirm={() => doRec.mutate()}
      >
        <div className={styles.formGrid}>
          <Field label="Returned to stock">
            <Input type="number" min={0} value={rec.returned} onChange={(e) => setRec({ ...rec, returned: e.target.value })} />
          </Field>
          <Field label="Wasted / damaged">
            <Input type="number" min={0} value={rec.wastage} onChange={(e) => setRec({ ...rec, wastage: e.target.value })} />
          </Field>
          <Field label="Note" full hint={recError ?? undefined}>
            <textarea className={base.textarea} value={rec.note} onChange={(e) => setRec({ ...rec, note: e.target.value })} maxLength={300} />
          </Field>
        </div>
      </ConfirmDialog>
    </div>
  );
}
