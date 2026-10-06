import { useState } from "react";
import { Pause, Play, Plus, X } from "lucide-react";
import {
  useCoupons,
  usePromotionCampaigns,
  useBanners,
  usePromoAnalytics,
  usePromoStats,
  useSetCampaignStatus,
  useCreateCoupon,
  useUpdateCoupon,
  useDeleteCoupon,
} from "@/modules/catalog/hooks/usePromotions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { COMMERCE_CONFIGS } from "@/services/workspace/data/commerce";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { CouponFormValues, PromoCard, PromoKind } from "@/types/promotions";
import type { WorkspaceCell, WorkspaceRow } from "@/types/common";
import styles from "./PromotionsPage.module.css";

const CONFIG = COMMERCE_CONFIGS.promotions;
const TABS = CONFIG?.tabs ?? [];
const ANALYTICS_COLUMNS = CONFIG?.columns ?? [];
const TOGGLEABLE_STATUSES = ["Live", "Scheduled", "Paused"];

function parseUsage(label: string | undefined): { used: number; total: number } | null {
  if (!label) return null;
  const m = label.match(/^([\d,]+)\s*\/\s*([\d,]+)$/);
  if (!m) return null;
  const used = Number(m[1]!.replace(/,/g, ""));
  const total = Number(m[2]!.replace(/,/g, ""));
  if (!Number.isFinite(used) || !Number.isFinite(total) || total <= 0) return null;
  return { used, total };
}

function promoToRow(card: PromoCard): WorkspaceRow {
  return [card.code, card.type, card.scope, card.value, card.minOrder, card.usage, card.window, card.status];
}

function renderCell(cell: WorkspaceCell) {
  if (cell == null) return null;
  if (typeof cell === "string") return cell;
  return <Badge label={cell.label} tone={cell.tone} />;
}

function CampaignGrid({
  kind,
  cards,
  canEdit,
  pendingCode,
  onToggle,
  onDelete,
  onEdit,
  onEnd,
}: {
  kind: PromoKind;
  cards: PromoCard[];
  canEdit: boolean;
  pendingCode: string | undefined;
  onToggle: (card: PromoCard) => void;
  onDelete?: (card: PromoCard) => void;
  onEdit?: (card: PromoCard) => void;
  onEnd?: (card: PromoCard) => void;
}) {
  if (cards.length === 0) {
    return <EmptyState title={`No ${kind === "coupon" ? "coupons" : "promotions"} yet`} />;
  }
  return (
    <div className={styles.grid}>
      {cards.map((card) => {
        const usage = parseUsage(card.usage);
        const canToggle = TOGGLEABLE_STATUSES.includes(card.status?.label ?? "");
        const isLive = card.status?.label === "Live";
        return (
          <Card key={card.code} className={styles.card}>
            <div className={styles.cardTop}>
              <span className={styles.code}>{card.code}</span>
              <Badge label={card.status?.label} tone={card.status?.tone} />
            </div>
            <div className={styles.meta}>
              {card.type} · {card.scope}
            </div>

            <div className={styles.valueRow}>
              <div className={styles.valueCell}>
                <span className={styles.valueNum}>{card.value}</span>
                <span className={styles.valueLabel}>Value</span>
              </div>
              <div className={styles.valueCell}>
                <span className={styles.valueNum}>{card.minOrder}</span>
                <span className={styles.valueLabel}>Min order</span>
              </div>
            </div>

            <div className={styles.usageBlock}>
              {usage ? (
                <>
                  <div className={styles.usageBar}>
                    <div
                      className={styles.usageFill}
                      style={{ width: `${Math.min(100, (usage.used / usage.total) * 100)}%` }}
                    />
                  </div>
                  <div className={styles.usageLabel}>{card.usage} used</div>
                </>
              ) : (
                <div className={styles.usageLabel}>{card.usage}</div>
              )}
            </div>

            <div className={styles.window}>{card.window}</div>

            {canEdit && (canToggle || (kind === "coupon" && card.id && onDelete)) ? (
              <div className={styles.actionRow}>
                {canToggle ? (
                  <Button
                    size="sm"
                    variant={isLive ? "secondary" : "primary"}
                    isLoading={pendingCode === card.code}
                    onClick={() => onToggle(card)}
                  >
                    {isLive ? <Pause size={13} /> : <Play size={13} />}
                    {isLive ? "Pause" : "Activate"}
                  </Button>
                ) : null}
                {kind === "coupon" && card.id && card.form && onEdit ? (
                  <Button size="sm" variant="secondary" onClick={() => onEdit(card)}>
                    Edit
                  </Button>
                ) : null}
                {canToggle && kind === "coupon" && onEnd ? (
                  <Button size="sm" variant="secondary" onClick={() => onEnd(card)}>
                    End
                  </Button>
                ) : null}
                {kind === "coupon" && card.id && onDelete ? (
                  <Button size="sm" variant="danger" onClick={() => onDelete(card)}>
                    Delete
                  </Button>
                ) : null}
              </div>
            ) : null}
          </Card>
        );
      })}
    </div>
  );
}

function CouponFormModal({
  initial,
  onClose,
  onSubmit,
  isLoading,
}: {
  initial?: CouponFormValues;
  onClose: () => void;
  onSubmit: (data: CouponFormValues) => void;
  isLoading: boolean;
}) {
  const isEdit = Boolean(initial);
  const [code, setCode] = useState(initial?.code ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [discountType, setDiscountType] = useState<CouponFormValues["discountType"]>(initial?.discountType ?? "percent");
  const [discountValue, setDiscountValue] = useState(initial ? String(initial.discountValue) : "");
  const [minOrder, setMinOrder] = useState(initial?.minOrderAmount ? String(initial.minOrderAmount) : "");
  const [validFrom, setValidFrom] = useState(initial?.validFrom ?? "");
  const [validTo, setValidTo] = useState(initial?.validTo ?? "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const isFreeDelivery = discountType === "free_delivery";
    if (!code.trim() || (!isFreeDelivery && !discountValue)) return;
    onSubmit({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      discountType,
      discountValue: isFreeDelivery ? 0 : Number(discountValue),
      minOrderAmount: Number(minOrder) || 0,
      validFrom,
      validTo,
    });
  }

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <span className={styles.modalTitle}>{isEdit ? `Edit coupon — ${initial?.code}` : "New coupon"}</span>
          <button type="button" className={styles.modalClose} onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={submit} className={styles.modalForm}>
          <div className={styles.formRow}>
            <label className={styles.formLabel}>Code *</label>
            <input className={styles.formInput} placeholder="e.g. SAVE20" value={code} onChange={e => setCode(e.target.value.toUpperCase())} required readOnly={isEdit} />
          </div>
          <div className={styles.formRow}>
            <label className={styles.formLabel}>Name</label>
            <input className={styles.formInput} placeholder="Display name (optional)" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className={styles.formRow}>
            <label className={styles.formLabel}>Discount type</label>
            <select className={styles.formInput} value={discountType} onChange={e => setDiscountType(e.target.value as typeof discountType)}>
              <option value="percent">Percentage off</option>
              <option value="flat">Flat amount off</option>
              <option value="free_delivery">Free delivery</option>
            </select>
          </div>
          {discountType !== "free_delivery" && (
            <div className={styles.formRow}>
              <label className={styles.formLabel}>{discountType === "percent" ? "Discount %" : "Amount (₹)"} *</label>
              <input className={styles.formInput} type="number" min="0" placeholder={discountType === "percent" ? "e.g. 20" : "e.g. 50"} value={discountValue} onChange={e => setDiscountValue(e.target.value)} required />
            </div>
          )}
          <div className={styles.formRow}>
            <label className={styles.formLabel}>Min order (₹)</label>
            <input className={styles.formInput} type="number" min="0" placeholder="0" value={minOrder} onChange={e => setMinOrder(e.target.value)} />
          </div>
          <div className={styles.formTwoCol}>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>Valid from</label>
              <input className={styles.formInput} type="date" value={validFrom} onChange={e => setValidFrom(e.target.value)} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>Valid to</label>
              <input className={styles.formInput} type="date" value={validTo} onChange={e => setValidTo(e.target.value)} />
            </div>
          </div>
          <div className={styles.modalActions}>
            <Button size="sm" type="button" onClick={onClose}>Cancel</Button>
            <Button size="sm" variant="primary" type="submit" isLoading={isLoading}>{isEdit ? "Save changes" : "Create coupon"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PromotionsPage() {
  const [tab, setTab] = useState(TABS[0] ?? "Coupons");
  const [pendingCode, setPendingCode] = useState<string | undefined>(undefined);
  const [view, setView] = useState<ViewMode>("workspace");
  const [showCreate, setShowCreate] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PromoCard | null>(null);
  const deleteCoupon = useDeleteCoupon();
  const [editing, setEditing] = useState<PromoCard | null>(null);
  const [pendingEnd, setPendingEnd] = useState<PromoCard | null>(null);
  const updateCoupon = useUpdateCoupon();

  const { data: stats } = usePromoStats();
  const { data: coupons, isLoading: couponsLoading, isError: couponsError, refetch: refetchCoupons } = useCoupons();
  const {
    data: promotions,
    isLoading: promotionsLoading,
    isError: promotionsError,
    refetch: refetchPromotions,
  } = usePromotionCampaigns();
  const { data: banners, isLoading: bannersLoading, isError: bannersError, refetch: refetchBanners } = useBanners();
  const {
    data: analytics,
    isLoading: analyticsLoading,
    isError: analyticsError,
    refetch: refetchAnalytics,
  } = usePromoAnalytics();

  const setStatus = useSetCampaignStatus();
  const createCoupon = useCreateCoupon();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canEdit = can("promotions", "edit");

  function toggle(card: PromoCard) {
    const action = card.status?.label === "Live" ? "pause" : "activate";
    setPendingCode(card.code);
    setStatus.mutate(
      { kind: card.kind, code: card.code, action },
      {
        onSuccess: () => pushToast(`${card.code} ${action === "pause" ? "paused" : "activated"}`, "success"),
        onError: () => pushToast("Couldn't update campaign status", "error"),
        onSettled: () => setPendingCode(undefined),
      }
    );
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip moduleId="promotions" kpis={[
        { label: "Active coupons",   value: stats ? String(stats.active)  : String((coupons ?? []).filter(c => c.status?.label === "Live").length) },
        { label: "Scheduled",        value: stats ? String(stats.inactive) : String((coupons ?? []).filter(c => c.status?.label === "Scheduled").length) },
        { label: "Expired",          value: stats ? String(stats.expired)  : String((coupons ?? []).filter(c => c.status?.label === "Expired").length) },
        { label: "Total coupons",    value: stats ? String(stats.total)    : String((coupons ?? []).length) },
        { label: "Total redemptions",value: stats ? String(stats.totalRedemptions) : "—" },
        { label: "Live promotions",  value: String((promotions ?? []).filter(p => p.status?.label === "Live").length) },
      ]} />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        {(tab === "Coupons" || tab === "Promotions") && <ViewToggle view={view} onChange={setView} />}
        {canEdit ? (
          <Button size="sm" variant="primary" onClick={() => setShowCreate(true)}>
            <Plus size={13} /> New campaign
          </Button>
        ) : null}
      </div>

      {tab === "Coupons" ? (
        couponsLoading ? (
          <CardSkeleton />
        ) : couponsError || !coupons ? (
          <ErrorState message="Couldn't load coupons." onRetry={() => refetchCoupons()} />
        ) : view === "list" ? (
          <RecordsListTable columns={CONFIG?.columns ?? []} rows={coupons.map(promoToRow)} />
        ) : (
          <CampaignGrid
            kind="coupon"
            cards={coupons}
            canEdit={canEdit}
            pendingCode={pendingCode}
            onToggle={toggle}
            onDelete={setPendingDelete}
            onEdit={setEditing}
            onEnd={setPendingEnd}
          />
        )
      ) : null}

      {tab === "Promotions" ? (
        promotionsLoading ? (
          <CardSkeleton />
        ) : promotionsError || !promotions ? (
          <ErrorState message="Couldn't load promotions." onRetry={() => refetchPromotions()} />
        ) : view === "list" ? (
          <RecordsListTable columns={CONFIG?.columns ?? []} rows={promotions.map(promoToRow)} />
        ) : (
          <CampaignGrid
            kind="promotion"
            cards={promotions}
            canEdit={canEdit}
            pendingCode={pendingCode}
            onToggle={toggle}
          />
        )
      ) : null}

      {tab === "Banners" ? (
        bannersLoading ? (
          <CardSkeleton />
        ) : bannersError || !banners ? (
          <ErrorState message="Couldn't load banners." onRetry={() => refetchBanners()} />
        ) : banners.length === 0 ? (
          <EmptyState title="No banners scheduled" />
        ) : (
          <div className={styles.bannerList}>
            {banners.map((banner) => (
              <Card key={banner.name} className={styles.bannerRow}>
                <div className={styles.bannerName}>{banner.name}</div>
                <div className={styles.bannerField}>
                  <span className={styles.fieldLabel}>Slot</span>
                  <span className={styles.fieldValue}>{banner.slot}</span>
                </div>
                <div className={styles.bannerField}>
                  <span className={styles.fieldLabel}>Views</span>
                  <span className={styles.fieldValue}>{banner.views}</span>
                </div>
                <div className={styles.bannerField}>
                  <span className={styles.fieldLabel}>Window</span>
                  <span className={styles.fieldValue}>{banner.window}</span>
                </div>
                <Badge label={banner.status?.label} tone={banner.status?.tone} />
              </Card>
            ))}
          </div>
        )
      ) : null}

      {showCreate && (
        <CouponFormModal
          isLoading={createCoupon.isPending}
          onClose={() => setShowCreate(false)}
          onSubmit={(data) => {
            createCoupon.mutate(data, {
              onSuccess: () => { pushToast("Coupon created", "success"); setShowCreate(false); setTab("Coupons"); },
              onError: (err) => pushToast((err as Error).message || "Couldn't create coupon", "error"),
            });
          }}
        />
      )}

      {editing?.id && editing.form && (
        <CouponFormModal
          key={editing.id}
          initial={editing.form}
          isLoading={updateCoupon.isPending}
          onClose={() => setEditing(null)}
          onSubmit={({ code: _code, ...input }: CouponFormValues) => {
            if (!editing.id) return;
            updateCoupon.mutate({ id: editing.id, input }, {
              onSuccess: () => { pushToast(`${editing.code} updated`, "success"); setEditing(null); },
              onError: (err) => pushToast((err as Error).message || "Couldn't update coupon", "error"),
            });
          }}
        />
      )}

      {tab === "Analytics" ? (
        analyticsLoading ? (
          <CardSkeleton />
        ) : analyticsError || !analytics ? (
          <ErrorState message="Couldn't load analytics." onRetry={() => refetchAnalytics()} />
        ) : analytics.length === 0 ? (
          <EmptyState title="No analytics yet" />
        ) : (
          <Card className={styles.tableCard}>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {ANALYTICS_COLUMNS.map((c) => (
                      <th key={c}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {analytics.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td key={j} className={j === 0 ? styles.mono : undefined}>
                          {renderCell(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )
      ) : null}
      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={`Delete coupon ${pendingDelete?.code ?? ""}?`}
        description="This removes the coupon. Existing orders are not changed."
        confirmLabel="Delete coupon"
        tone="danger"
        isLoading={deleteCoupon.isPending}
        onConfirm={() => {
          if (!pendingDelete?.id) return;
          deleteCoupon.mutate(pendingDelete.id, {
            onSuccess: () => {
              pushToast(`${pendingDelete.code} deleted`, "success");
              setPendingDelete(null);
            },
            onError: (err) => pushToast(err instanceof Error ? err.message : "Couldn't delete this coupon", "error"),
          });
        }}
      />
      <ConfirmDialog
        open={pendingEnd !== null}
        onOpenChange={(open) => {
          if (!open) setPendingEnd(null);
        }}
        title={`End campaign ${pendingEnd?.code ?? ""}?`}
        description="Customers can no longer redeem it. The campaign is marked Expired and can't be reactivated."
        confirmLabel="End campaign"
        tone="danger"
        isLoading={setStatus.isPending}
        onConfirm={() => {
          if (!pendingEnd) return;
          const card = pendingEnd;
          setStatus.mutate(
            { kind: card.kind, code: card.id ?? card.code, action: "end" },
            {
              onSuccess: () => { pushToast(`${card.code} ended`, "success"); setPendingEnd(null); },
              onError: (err) => pushToast(err instanceof Error ? err.message : "Couldn't end this campaign", "error"),
            },
          );
        }}
      />
    </div>
  );
}
