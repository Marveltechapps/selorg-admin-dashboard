import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { inboxApi, type InboxNotification, type InboxPrefs, type InboxQuery } from "../inboxApi";
import styles from "./NotificationCenterPage.module.css";

const BUCKETS = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "read", label: "Read" },
  { id: "critical", label: "Critical" },
  { id: "orders", label: "Orders" },
  { id: "payments", label: "Payments" },
  { id: "riders", label: "Riders" },
  { id: "pickers", label: "Pickers" },
  { id: "customers", label: "Customers" },
  { id: "inventory", label: "Inventory" },
  { id: "catalog", label: "Catalog" },
  { id: "stalls", label: "Stalls" },
  { id: "delivery", label: "Delivery" },
  { id: "system", label: "System" },
  { id: "security", label: "Security" },
] as const;

const CATEGORY_BUCKETS = new Set(["orders", "payments", "riders", "pickers", "customers", "inventory", "catalog", "stalls", "delivery", "system", "security"]);

function whenLabel(iso: string): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "";
  return new Date(iso).toLocaleString();
}

function itemTitle(item: InboxNotification): string {
  const number = typeof item.metadata?.orderNumber === "string" ? item.metadata.orderNumber : "";
  if (number && !item.title.includes(number)) return `${item.title} · ${number}`;
  return item.title;
}

function queryFor(bucket: string, draft: { q: string; severity: string; module: string; eventType: string; from: string; to: string; role: string }, page: number): InboxQuery {
  const query: InboxQuery = { page, limit: 20 };
  if (bucket === "unread" || bucket === "read") query.status = bucket;
  else if (bucket === "critical") query.bucket = "critical";
  else if (CATEGORY_BUCKETS.has(bucket)) query.category = bucket;
  if (draft.q.trim()) query.q = draft.q.trim();
  if (draft.severity) query.severity = draft.severity;
  if (draft.module.trim()) query.module = draft.module.trim();
  if (draft.eventType.trim()) query.eventType = draft.eventType.trim();
  if (draft.role.trim()) query.role = draft.role.trim();
  if (draft.from) query.from = new Date(draft.from).toISOString();
  if (draft.to) query.to = new Date(`${draft.to}T23:59:59`).toISOString();
  return query;
}

export function NotificationCenterPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [bucket, setBucket] = useState("all");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState({ q: "", severity: "", module: "", eventType: "", from: "", to: "", role: "" });
  const [applied, setApplied] = useState(draft);
  const prefs = useQuery({ queryKey: ["admin-inbox", "prefs"], queryFn: () => inboxApi.preferences() });
  const list = useQuery({
    queryKey: ["admin-inbox", "list", bucket, applied, page],
    queryFn: () => inboxApi.list(queryFor(bucket, applied, page)),
  });

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setApplied(draft);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(handle);
  }, [draft]);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-inbox"] });
  };
  const markRead = useMutation({ mutationFn: (id: string) => inboxApi.markRead(id), onSuccess: refresh });
  const markUnread = useMutation({ mutationFn: (id: string) => inboxApi.markUnread(id), onSuccess: refresh });
  const archive = useMutation({ mutationFn: (id: string) => inboxApi.archive(id), onSuccess: refresh });
  const readAll = useMutation({ mutationFn: () => inboxApi.markAllRead(), onSuccess: refresh });
  const savePrefs = useMutation({
    mutationFn: (patch: Partial<InboxPrefs>) => inboxApi.savePreferences(patch),
    onSuccess: refresh,
  });

  const items = list.data?.items ?? [];

  function openItem(item: InboxNotification) {
    if (!item.isRead) markRead.mutate(item.id);
    if (item.actionUrl) navigate(item.actionUrl);
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <div>
          <h1 className={styles.title}>Notification centre</h1>
          <p className={styles.sub}>Operational alerts for your role and locations. Critical and security alerts stay on.</p>
        </div>
        <Button type="button" variant="secondary" onClick={() => readAll.mutate()} disabled={readAll.isPending}>
          Mark all read
        </Button>
      </div>

      <div className={styles.tabs}>
        {BUCKETS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles.tab}
            data-active={bucket === item.id}
            onClick={() => {
              setBucket(item.id);
              setPage(1);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <Card className={styles.filters}>
        <input className={styles.input} placeholder="Search order, customer, rider, picker, message" value={draft.q} onChange={(e) => setDraft({ ...draft, q: e.target.value })} />
        <select className={styles.input} value={draft.severity} onChange={(e) => setDraft({ ...draft, severity: e.target.value })}>
          <option value="">Severity</option>
          {["INFO", "SUCCESS", "WARNING", "ERROR", "CRITICAL", "ACTION_REQUIRED"].map((sev) => (
            <option key={sev} value={sev}>{sev}</option>
          ))}
        </select>
        <input className={styles.input} placeholder="Module" value={draft.module} onChange={(e) => setDraft({ ...draft, module: e.target.value })} />
        <input className={styles.input} placeholder="Event type" value={draft.eventType} onChange={(e) => setDraft({ ...draft, eventType: e.target.value })} />
        <input className={styles.input} placeholder="Role" value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} />
        <input className={styles.input} type="date" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} aria-label="From date" />
        <input className={styles.input} type="date" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} aria-label="To date" />
      </Card>

      {list.isLoading ? <CardSkeleton /> : null}
      {list.isError ? <ErrorState message="Couldn't load notifications." onRetry={() => list.refetch()} /> : null}
      {!list.isLoading && !list.isError && items.length === 0 ? <EmptyState title="No notifications" description="Events for your role and stores will appear here." /> : null}

      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={styles.row} data-unread={!item.isRead}>
            <button type="button" className={styles.main} onClick={() => openItem(item)}>
              <span className={styles.rowTitle}>
                <span className={styles.sev} data-sev={item.severity}>{item.severity}</span>
                {itemTitle(item)}
              </span>
              <span className={styles.rowMessage}>{item.message}</span>
              <span className={styles.rowMeta}>
                <span>{item.category}</span>
                <span>{item.module}</span>
                {item.orderId ? <span>Order {item.metadata?.orderNumber ? String(item.metadata.orderNumber) : item.orderId}</span> : null}
                <span>{whenLabel(item.createdAt)}</span>
              </span>
            </button>
            <div className={styles.actions}>
              {item.requiresAction && item.actionUrl ? (
                <button type="button" className={styles.linkBtn} onClick={() => openItem(item)}>View</button>
              ) : null}
              <button type="button" className={styles.linkBtn} onClick={() => (item.isRead ? markUnread.mutate(item.id) : markRead.mutate(item.id))}>
                {item.isRead ? "Mark unread" : "Mark read"}
              </button>
              <button type="button" className={styles.linkBtn} onClick={() => archive.mutate(item.id)}>Archive</button>
            </div>
          </li>
        ))}
      </ul>

      {list.data && list.data.pages > 1 ? (
        <div className={styles.pager}>
          <Button type="button" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
          <span>Page {list.data.page} of {list.data.pages}</span>
          <Button type="button" variant="secondary" disabled={page >= list.data.pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      ) : null}

      <Card className={styles.prefs}>
        <div className={styles.prefTitle}>Delivery preferences</div>
        <p className={styles.sub}>Critical and security notifications stay in the inbox even if a category is muted. Sound plays only after you open the bell once.</p>
        {prefs.data ? (
          <div className={styles.prefGrid}>
            {([
              ["toast", "Realtime toast"],
              ["sound", "Sound"],
              ["email", "Email"],
              ["push", "Browser push"],
              ["sms", "SMS"],
              ["whatsapp", "WhatsApp"],
            ] as const).map(([key, label]) => (
              <label key={key} className={styles.pref}>
                <input
                  type="checkbox"
                  checked={Boolean(prefs.data?.[key])}
                  onChange={(e) => savePrefs.mutate({ [key]: e.target.checked })}
                />
                {label}
              </label>
            ))}
            {["orders", "payments", "riders", "pickers", "customers", "inventory", "catalog", "stalls", "delivery", "workforce", "system"].map((category) => (
              <label key={category} className={styles.pref}>
                <input
                  type="checkbox"
                  checked={prefs.data?.categories?.[category] !== false}
                  onChange={(e) => savePrefs.mutate({ categories: { ...prefs.data?.categories, [category]: e.target.checked } })}
                />
                {category}
              </label>
            ))}
          </div>
        ) : null}
      </Card>
    </div>
  );
}
