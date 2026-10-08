import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { api } from "@/lib/apiClient";
import { useCustomers, useCreateCustomer } from "@/modules/commerce/hooks/useCustomers";
import { CustomerFormModal } from "@/modules/commerce/components/CustomerFormModal";
import type { NewCustomerInput } from "@/services/commerce/customerService";
import { COMMERCE_CONFIGS } from "@/services/workspace/data/commerce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { KpiStat } from "@/types/common";
import type { Customer } from "@/types/commerce";
import styles from "./CustomersPage.module.css";

const CONFIG = COMMERCE_CONFIGS.customers;
const TABS = CONFIG?.tabs ?? [];

function deriveKpis(customers: Customer[]): KpiStat[] {
  const total = customers.length;
  const active = customers.filter((c) => c.status.label === "Active").length;
  const blocked = customers.filter((c) => c.status.label === "Blocked").length;
  const withTickets = customers.filter((c) => c.tickets !== "0").length;
  const walletFloat = customers.reduce((sum, c) => sum + c.walletBalance, 0);
  const walletStr = walletFloat >= 100000
    ? `₹${(walletFloat / 100000).toFixed(1)}L`
    : walletFloat >= 1000
    ? `₹${(walletFloat / 1000).toFixed(1)}K`
    : `₹${walletFloat}`;
  return [
    { label: "Total customers", value: total.toLocaleString("en-IN") },
    { label: "Active", value: active.toLocaleString("en-IN") },
    { label: "Blocked", value: blocked.toLocaleString("en-IN"), color: blocked > 0 ? "var(--red-tx)" : undefined },
    { label: "Wallet float", value: walletStr },
    { label: "Open tickets", value: withTickets.toLocaleString("en-IN"), color: withTickets > 0 ? "var(--amber-tx)" : undefined },
  ];
}

function SimpleTab({ tab, customers, onOpen }: { tab: string; customers: Customer[]; onOpen: (id: string) => void }) {
  const refunds = useQuery({
    queryKey: ["customer-refund-queue"],
    enabled: tab === "Refund history",
    queryFn: async () => {
      const res = await api.get<{ items?: Array<Record<string, unknown>> }>("/api/v1/admin/finance/refunds/queue?limit=50");
      return res.items ?? [];
    },
  });

  if (tab === "Wallets") {
    const rows = customers.filter((c) => c.walletBalance > 0);
    if (rows.length === 0) return <EmptyState title="No wallets with a balance" />;
    return (
      <Card className={styles.tableCard}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                {(CONFIG?.columns ?? []).map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className={styles.orderRow} onClick={() => onOpen(c.id)}>
                  <td>
                    <div>{c.name}</div>
                    <div className={styles.publicId}>{c.uniqueId || "—"}</div>
                  </td>
                  <td>{c.phone}</td>
                  <td>{c.orders}</td>
                  <td>{c.totalSpend}</td>
                  <td>{c.lastOrder}</td>
                  <td>{formatRupees(c.walletBalance)}</td>
                  <td>{c.tickets}</td>
                  <td><Badge label={c.status.label} tone={c.status.tone} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    );
  }

  if (tab === "Refund history") {
    if (refunds.isLoading) return <CardSkeleton />;
    if (refunds.isError) return <ErrorState message={(refunds.error as Error).message} onRetry={() => refunds.refetch()} />;
    const rows = refunds.data ?? [];
    if (rows.length === 0) return <EmptyState title="No refunds in the queue" />;
    return (
      <Card className={styles.tableCard}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Order</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Requested</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const requested = row.requestedAt || row.createdAt;
                return (
                  <tr key={String(row._id || row.id || i)}>
                    <td>{String(row.customerName || "—")}</td>
                    <td>{String(row.orderNumber || "—")}</td>
                    <td>{formatRupees(Number(row.amount || 0))}</td>
                    <td>{String(row.status || "—")}</td>
                    <td>{requested ? new Date(String(requested)).toLocaleString("en-IN") : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    );
  }

  return <EmptyState title="Open a customer from the Customers tab to see their orders." />;
}

function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function CustomersPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(TABS[0] ?? "Customers");
  const [query, setQuery] = useState("");
  const { data: customers, isLoading, isError, refetch } = useCustomers();
  const createCustomer = useCreateCustomer();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canCreate = can("customers", "create");
  const [newCustomerOpen, setNewCustomerOpen] = useState(false);

  const kpis = useMemo(() => (customers ? deriveKpis(customers) : []), [customers]);
  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      (customers ?? []).filter(
        (c) => !q || [c.name, c.phone, c.email, c.uniqueId].filter(Boolean).join(" ").toLowerCase().includes(q)
      ),
    [customers, q]
  );

  if (isLoading) return <CardSkeleton />;
  if (isError || !customers) return <ErrorState message="Couldn't load customers." onRetry={() => refetch()} />;

  const openCustomer = (id: string) => navigate(`/customers/${id}`);

  return (
    <div className={styles.wrap}>
      <PurposeBanner moduleId="customers" />

      <KpiStrip kpis={kpis} moduleId="customers" />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        {tab === "Customers" ? (
          <input
            className={styles.search}
            placeholder="Search name, phone, email, ID…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        ) : null}
        {canCreate ? (
          <Button size="sm" variant="primary" onClick={() => setNewCustomerOpen(true)}>
            <Plus size={13} /> New customer
          </Button>
        ) : null}
      </div>

      {tab === "Customers" ? (
        visible.length === 0 ? (
          <EmptyState title={q ? "No customers match your search" : "No customers found"} />
        ) : (
          <div className={styles.customerGrid}>
            {visible.map((c) => (
              <button
                key={c.id}
                type="button"
                className={styles.customerCardBtn}
                onClick={() => openCustomer(c.id)}
              >
                <Card className={styles.customerCard}>
                  <div className={styles.cardTop}>
                    <span className={styles.customerName}>{c.name}</span>
                    <Badge label={c.status.label} tone={c.status.tone} />
                  </div>
                  <div className={styles.publicId}>{c.uniqueId || "—"}</div>
                  <div className={styles.cardMeta}>{c.phone}</div>

                  <div className={styles.statRow}>
                    <div className={styles.statCell}>
                      <span className={styles.statValue}>{c.orders}</span>
                      <span className={styles.statLabel}>Orders</span>
                    </div>
                    <div className={styles.statCell}>
                      <span className={styles.statValue}>{c.totalSpend}</span>
                      <span className={styles.statLabel}>Spend</span>
                    </div>
                    <div className={styles.statCell}>
                      <span className={styles.statValue}>{formatRupees(c.walletBalance)}</span>
                      <span className={styles.statLabel}>Wallet</span>
                    </div>
                  </div>
                </Card>
              </button>
            ))}
          </div>
        )
      ) : (
        <SimpleTab tab={tab} customers={customers} onOpen={openCustomer} />
      )}

      <CustomerFormModal
        open={newCustomerOpen}
        onOpenChange={setNewCustomerOpen}
        isLoading={createCustomer.isPending}
        onSubmit={(input: NewCustomerInput) => {
          createCustomer.mutate(input, {
            onSuccess: (c) => {
              pushToast(`${c.name} registered`, "success");
              setNewCustomerOpen(false);
              openCustomer(c.id);
            },
            onError: (e) => pushToast((e as Error).message, "error"),
          });
        }}
      />
    </div>
  );
}
