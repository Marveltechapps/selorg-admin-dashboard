import { useState, useMemo } from "react";
import { Plus } from "lucide-react";
import { useCustomers, useCreditWallet, useSetCustomerStatus, useCreateCustomer } from "@/modules/commerce/hooks/useCustomers";
import { CustomerFormModal } from "@/modules/commerce/components/CustomerFormModal";
import type { NewCustomerInput } from "@/services/commerce/customerService";
import { COMMERCE_CONFIGS } from "@/services/workspace/data/commerce";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, FieldLabel } from "@/components/ui/Input";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { PurposeBanner } from "@/components/workspace/PurposeBanner";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { WorkspaceCell, KpiStat } from "@/types/common";
import type { Customer } from "@/types/commerce";
import styles from "./CustomersPage.module.css";

const ACTIVITY_BY_STATUS: Record<string, { title: string; meta: string }[]> = {
  default: [
    { title: "Order placed", meta: "Today 19:02 · Customer app" },
    { title: "Wallet credit applied", meta: "Today 18:31 · Support · goodwill" },
    { title: "Order delivered in 10.4 min", meta: "Yesterday · Rider" },
    { title: "Refund completed — missing item", meta: "24 Aug · Finance" },
    { title: "Support ticket closed · CSAT 5", meta: "22 Aug" },
  ],
};

const CONFIG = COMMERCE_CONFIGS.customers;
const TABS = CONFIG?.tabs ?? [];

function deriveKpis(customers: Customer[]): KpiStat[] {
  const total = customers.length;
  const active = customers.filter((c) => c.status.label === "Active").length;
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
    { label: "Wallet float", value: walletStr },
    { label: "Open tickets", value: withTickets.toLocaleString("en-IN"), color: withTickets > 0 ? "var(--amber-tx)" : undefined },
  ];
}

function renderCell(cell: WorkspaceCell) {
  if (typeof cell === "string") return cell;
  return <Badge label={cell.label} tone={cell.tone} />;
}

function SimpleTab({ tab }: { tab: string }) {
  const columns = CONFIG?.columns ?? [];
  const rows = CONFIG?.rows[tab] ?? [];
  if (rows.length === 0) return <EmptyState title={`No data in "${tab}"`} />;
  return (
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
            {rows.map((row, i) => (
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
  );
}

function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function CustomersPage() {
  const [tab, setTab] = useState(TABS[0] ?? "Customers");
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const { data: customers, isLoading, isError, refetch } = useCustomers();
  const creditWallet = useCreditWallet();
  const setStatus = useSetCustomerStatus();
  const createCustomer = useCreateCustomer();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canCredit = can("customers", "edit");
  const [showCreditForm, setShowCreditForm] = useState(false);
  const [newCustomerOpen, setNewCustomerOpen] = useState(false);

  const kpis = useMemo(() => (customers ? deriveKpis(customers) : []), [customers]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !customers) return <ErrorState message="Couldn't load customers." onRetry={() => refetch()} />;

  const selected: Customer | undefined = customers.find((c) => c.id === selectedId) ?? customers[0];

  function submitCredit() {
    if (!selected) return;
    const value = Number(amount);
    if (!value || value <= 0) {
      pushToast("Enter a valid credit amount", "error");
      return;
    }
    if (!reason.trim()) {
      pushToast("Add a reason for the credit", "error");
      return;
    }
    creditWallet.mutate(
      { id: selected.id, amount: value },
      {
        onSuccess: () => {
          pushToast(`Credited ${formatRupees(value)} to ${selected.name}'s wallet — ${reason.trim()}`, "success");
          setAmount("");
          setReason("");
        },
        onError: () => pushToast("Couldn't credit wallet", "error"),
      }
    );
  }

  function blockCustomer() {
    if (!selected) return;
    setStatus.mutate(
      { id: selected.id, status: { label: "Blocked", tone: "red" } },
      { onSuccess: () => pushToast(`${selected.name} blocked`, "success") }
    );
  }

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
        {canCredit ? (
          <Button size="sm" variant="primary" onClick={() => setNewCustomerOpen(true)}>
            <Plus size={13} /> New customer
          </Button>
        ) : null}
      </div>

      {tab === "Customers" ? (
        <>
          {customers.length === 0 ? (
            <EmptyState title="No customers found" />
          ) : (
            <div className={styles.customerGrid}>
              {customers.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={styles.customerCardBtn}
                  data-selected={c.id === selected?.id}
                  onClick={() => setSelectedId(c.id)}
                >
                  <Card className={styles.customerCard}>
                    <div className={styles.cardTop}>
                      <span className={styles.customerName}>{c.name}</span>
                      <Badge label={c.status.label} tone={c.status.tone} />
                    </div>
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
          )}

          {selected ? (
            <Card className={styles.detailStrip}>
              <div className={styles.detailHeader}>
                <div>
                  <div className={styles.detailTitle}>{selected.name}</div>
                  <div className={styles.detailMeta}>{selected.phone}</div>
                </div>
                <Badge label={selected.status.label} tone={selected.status.tone} />
              </div>

              <div className={styles.detailFields}>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Orders</span>
                  <span className={styles.fieldValue}>{selected.orders}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Total spend</span>
                  <span className={styles.fieldValue}>{selected.totalSpend}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Last order</span>
                  <span className={styles.fieldValue}>{selected.lastOrder}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Wallet balance</span>
                  <span className={styles.fieldValue}>{formatRupees(selected.walletBalance)}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Open tickets</span>
                  <span className={styles.fieldValue}>{selected.tickets}</span>
                </div>
              </div>

              <div className={styles.actionRow}>
                <Button size="sm" onClick={() => pushToast(`Opening orders for ${selected.name}`, "info")}>
                  View orders
                </Button>
                {canCredit ? (
                  <Button size="sm" onClick={() => setShowCreditForm((v) => !v)}>
                    Adjust wallet
                  </Button>
                ) : null}
                {can("customers", "refund") ? (
                  <Button size="sm" onClick={() => pushToast(`Issue refund for ${selected.name} — coming soon`, "info")}>
                    Issue refund
                  </Button>
                ) : null}
                <Button size="sm" onClick={() => pushToast(`Ticket raised for ${selected.name}`, "success")}>
                  Raise ticket
                </Button>
                {canCredit ? (
                  <Button size="sm" variant="danger" isLoading={setStatus.isPending} onClick={blockCustomer}>
                    Block customer
                  </Button>
                ) : null}
                <Button size="sm" onClick={() => pushToast(`Exporting profile for ${selected.name}`, "success")}>
                  Export profile
                </Button>
              </div>

              {canCredit && showCreditForm ? (
                <div className={styles.creditForm}>
                  <div className={styles.creditFormTitle}>Credit wallet</div>
                  <div className={styles.creditFormRow}>
                    <div className={styles.creditField}>
                      <FieldLabel>Amount (₹)</FieldLabel>
                      <Input
                        type="number"
                        min={1}
                        placeholder="e.g. 200"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                    </div>
                    <div className={styles.creditFieldGrow}>
                      <FieldLabel>Reason</FieldLabel>
                      <Input
                        placeholder="e.g. Refund goodwill credit"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                      />
                    </div>
                    <Button variant="primary" size="sm" isLoading={creditWallet.isPending} onClick={submitCredit}>
                      Credit wallet
                    </Button>
                  </div>
                </div>
              ) : null}
            </Card>
          ) : null}

          {selected ? (
            <Card className={styles.activityCard}>
              <div className={styles.activityTitle}>Customer activity</div>
              <div className={styles.activityList}>
                {(ACTIVITY_BY_STATUS.default ?? []).map((entry) => (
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
          ) : null}
        </>
      ) : (
        <SimpleTab tab={tab} />
      )}

      <CustomerFormModal
        open={newCustomerOpen}
        onOpenChange={setNewCustomerOpen}
        isLoading={createCustomer.isPending}
        onSubmit={(input: NewCustomerInput) => {
          createCustomer.mutate(input, {
            onSuccess: (c) => { pushToast(`${c.name} registered`, "success"); setNewCustomerOpen(false); },
            onError: (e) => pushToast((e as Error).message, "error"),
          });
        }}
      />
    </div>
  );
}
