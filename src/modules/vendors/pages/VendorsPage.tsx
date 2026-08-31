import { useMemo, useState } from "react";
import { useVendors, useSetVendorStatus } from "@/modules/vendors/hooks/useVendors";
import { WORKFORCE_CONFIGS } from "@/services/workspace/data/workforce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { FlowStrip } from "@/components/workspace/FlowStrip";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { WorkspaceCell, WorkspaceRow } from "@/types/common";
import type { Vendor } from "@/types/vendor";
import styles from "./VendorsPage.module.css";

const RECENT_ACTIVITY = [
  { title: "Approved transfer TR-2293", meta: "Today 19:14 · Transfers" },
  { title: "Adjusted stock for SEL-2214 (-12)", meta: "Today 18:02 · Inventory" },
  { title: "Signed in from MacBook Pro · Chrome", meta: "Yesterday · Auth" },
  { title: "Permission scope changed to all stores", meta: "24 Aug · Roles" },
];

function initials(name: string): string {
  return name
    .split(/[\s·]+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function renderCell(cell: WorkspaceCell) {
  if (typeof cell === "string") return cell;
  return <Badge label={cell.label} tone={cell.tone} />;
}

export function VendorsPage() {
  const { data: vendors, isLoading, isError, refetch } = useVendors();
  const setStatus = useSetVendorStatus();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const vendorConfig = WORKFORCE_CONFIGS.vendors;
  const [tab, setTab] = useState(vendorConfig?.tabs[0] ?? "All vendors");
  const [view, setView] = useState<ViewMode>("workspace");

  const filtered = useMemo(() => {
    if (!vendors) return [];
    const q = query.toLowerCase();
    return q ? vendors.filter((v) => v.name.toLowerCase().includes(q) || v.category.toLowerCase().includes(q)) : vendors;
  }, [vendors, query]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !vendors) return <ErrorState message="Couldn't load vendors." onRetry={() => refetch()} />;

  const designKpis = vendorConfig?.kpis;
  const active = vendors.filter((v) => v.status.label === "Active").length;
  const onHold = vendors.filter((v) => v.status.label === "On hold").length;
  const canApprove = can("vendors", "approve");
  const canEdit = can("vendors", "edit");
  const selected: Vendor | undefined = filtered.find((v) => v.id === selectedId) ?? filtered[0];

  function setVendorStatus(vendor: Vendor, label: string, tone: "green" | "amber" | "grey") {
    setStatus.mutate(
      { id: vendor.id, status: { label, tone } },
      { onSuccess: () => pushToast(`${vendor.name} — ${label}`, "success") }
    );
  }

  const columns = vendorConfig?.columns ?? [];
  const otherRows = tab !== "All vendors" ? (vendorConfig?.rows[tab] ?? []) : [];
  const vendorRows: WorkspaceRow[] = filtered.map((v) => [
    v.name,
    v.category,
    v.contact,
    v.skusSupplied,
    v.fillRate,
    v.rejectRate,
    v.spendMtd,
    v.status,
  ]);

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="vendors" />

      <KpiStrip
        moduleId="vendors"
        kpis={
          designKpis ?? [
            { value: String(vendors.length), label: "Vendors" },
            { value: String(active), label: "Active" },
            { value: String(onHold), label: "On hold", color: onHold ? "var(--amber-tx)" : undefined },
          ]
        }
      />

      {vendorConfig && vendorConfig.flow.length > 0 ? (
        <Card className={styles.flowCard}>
          <FlowStrip flow={vendorConfig.flow} activeIndex={vendorConfig.flowAt} />
        </Card>
      ) : null}

      <div className={styles.tabs}>
        {(vendorConfig?.tabs ?? ["All vendors"]).map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        <span className={styles.recordCount}>{tab === "All vendors" ? filtered.length : otherRows.length} records</span>
        {tab === "All vendors" ? <ViewToggle view={view} onChange={setView} /> : null}
        {canEdit ? (
          <Button variant="primary" size="sm" onClick={() => pushToast("New vendor draft created", "success")}>
            + New vendor
          </Button>
        ) : null}
      </div>

      {tab !== "All vendors" ? (
        otherRows.length === 0 ? (
          <EmptyState title={`No data in "${tab}"`} />
        ) : (
          <Card className={styles.tableCard}>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {columns.map((c) => (
                      <th key={c}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {otherRows.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td key={j}>{renderCell(cell)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )
      ) : (
        <>
          <input
            className={styles.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vendors or category"
            aria-label="Search vendors"
          />

          {filtered.length === 0 ? (
            <EmptyState title="No vendors found" />
          ) : view === "list" ? (
            <RecordsListTable
              columns={columns}
              rows={vendorRows}
              onRowClick={(i) => {
                setSelectedId(filtered[i]!.id);
                setView("workspace");
              }}
            />
          ) : (
            <div className={styles.board}>
              <Card className={styles.list}>
                {filtered.map((vendor) => (
                  <button
                    key={vendor.id}
                    type="button"
                    className={styles.listRow}
                    data-selected={vendor.id === selected?.id}
                    onClick={() => setSelectedId(vendor.id)}
                  >
                    <span className={styles.avatar}>{initials(vendor.name)}</span>
                    <div className={styles.listBody}>
                      <div className={styles.listName}>{vendor.name}</div>
                      <div className={styles.listCategory}>{vendor.category}</div>
                    </div>
                    <span className={styles.statusDot} data-tone={vendor.status.tone} />
                  </button>
                ))}
              </Card>

              {selected ? (
                <div className={styles.detailCol}>
                  <Card className={styles.detailCard}>
                    <div className={styles.detailHeader}>
                      <span className={styles.avatarLg}>{initials(selected.name)}</span>
                      <div className={styles.detailHeaderBody}>
                        <div className={styles.detailName}>{selected.name}</div>
                        <div className={styles.detailCategory}>{selected.category}</div>
                      </div>
                      <Badge label={selected.status.label} tone={selected.status.tone} />
                    </div>

                    <div className={styles.statsGrid}>
                      <div className={styles.statCell}>
                        <span className={styles.statLabel}>Category</span>
                        <span className={styles.statValue}>{selected.category}</span>
                      </div>
                      <div className={styles.statCell}>
                        <span className={styles.statLabel}>Contact</span>
                        <span className={styles.statValue}>{selected.contact}</span>
                      </div>
                      <div className={styles.statCell}>
                        <span className={styles.statLabel}>SKUs supplied</span>
                        <span className={styles.statValue}>{selected.skusSupplied}</span>
                      </div>
                      <div className={styles.statCell}>
                        <span className={styles.statLabel}>Fill rate</span>
                        <span className={styles.statValue}>{selected.fillRate}</span>
                      </div>
                      <div className={styles.statCell}>
                        <span className={styles.statLabel}>Reject rate</span>
                        <span className={styles.statValue}>{selected.rejectRate}</span>
                      </div>
                      <div className={styles.statCell}>
                        <span className={styles.statLabel}>Spend MTD</span>
                        <span className={styles.statValue}>{selected.spendMtd}</span>
                      </div>
                      <div className={styles.statCell}>
                        <span className={styles.statLabel}>Status</span>
                        <span className={styles.statValue}>{selected.status.label}</span>
                      </div>
                    </div>

                    {canEdit ? (
                      <div className={styles.actionsRow}>
                        {canApprove && selected.status.label !== "Active" ? (
                          <Button
                            size="sm"
                            isLoading={setStatus.isPending}
                            onClick={() => setVendorStatus(selected, "Active", "green")}
                          >
                            Approve vendor
                          </Button>
                        ) : null}
                        <Button size="sm" onClick={() => setVendorStatus(selected, "On hold", "amber")}>
                          Place on hold
                        </Button>
                        <Button size="sm" onClick={() => pushToast(`Quality issue logged for ${selected.name}`, "info")}>
                          Record quality issue
                        </Button>
                        <Button size="sm" onClick={() => pushToast(`Documents requested from ${selected.name}`, "info")}>
                          Request documents
                        </Button>
                        <Button size="sm" onClick={() => pushToast(`Opening performance review for ${selected.name}`, "info")}>
                          Review performance
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => setVendorStatus(selected, "Offboarded", "grey")}>
                          Offboard vendor
                        </Button>
                      </div>
                    ) : null}
                  </Card>

                  <Card className={styles.activityCard}>
                    <div className={styles.activityTitle}>Recent activity</div>
                    <div className={styles.activityList}>
                      {RECENT_ACTIVITY.map((entry) => (
                        <div key={entry.title} className={styles.activityRow}>
                          <span className={styles.activityDot} />
                          <div>
                            <div className={styles.activityEvent}>{entry.title}</div>
                            <div className={styles.activityMeta}>{entry.meta}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              ) : null}
            </div>
          )}
        </>
      )}
    </div>
  );
}
