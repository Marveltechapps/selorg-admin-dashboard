import { useMemo, useState } from "react";
import { Pause, Play, Plus, X } from "lucide-react";
import {
  usePromoCampaigns,
  useBanners,
  usePromotionsLive,
  useSetCampaignStatus,
  useCreateCoupon,
  useUpdateCoupon,
  useDeleteCoupon,
  useCreateBanner,
  useUpdateBanner,
  useDeleteBanner,
  useSetBannerActive,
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
import type { BannerFormValues, CouponFormValues, DiscountType, PromoBanner, PromoCard, PromoKind } from "@/types/promotions";
import type { WorkspaceCell, WorkspaceRow } from "@/types/common";
import styles from "./PromotionsPage.module.css";

const CONFIG = COMMERCE_CONFIGS.promotions;
const TABS = CONFIG?.tabs ?? [];
const ANALYTICS_COLUMNS = CONFIG?.columns ?? [];
const TOGGLEABLE_STATUSES = ["Live", "Scheduled", "Paused"];

function usedCount(label: string | undefined): number {
  const match = (label ?? "").replace(/,/g, "").match(/^(\d+)/);
  return match ? Number(match[1]) : 0;
}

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
    return (
      <EmptyState
        title={`No ${kind === "coupon" ? "coupons" : "promotions"} yet`}
        description={kind === "promotion" ? "BOGO, cashback, tiered offers, and campaigns tagged as promotions show up here." : undefined}
      />
    );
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

            {canEdit && (canToggle || card.id) ? (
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
                {card.id && card.form && onEdit ? (
                  <Button size="sm" variant="secondary" onClick={() => onEdit(card)}>
                    Edit
                  </Button>
                ) : null}
                {canToggle && onEnd ? (
                  <Button size="sm" variant="secondary" onClick={() => onEnd(card)}>
                    End
                  </Button>
                ) : null}
                {card.id && onDelete ? (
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

const COUPON_TYPES: { value: DiscountType; label: string }[] = [
  { value: "percent", label: "Percentage off" },
  { value: "flat", label: "Flat amount off" },
  { value: "free_delivery", label: "Free delivery" },
];

const PROMOTION_TYPES: { value: DiscountType; label: string }[] = [
  { value: "percent", label: "Percentage off" },
  { value: "flat", label: "Flat amount off" },
  { value: "bogo", label: "Buy one get one" },
  { value: "cashback", label: "Cashback" },
  { value: "tiered_flat", label: "Tiered amount" },
];

const BANNER_SLOTS = [
  { value: "hero", label: "Hero" },
  { value: "mid", label: "Mid" },
  { value: "large", label: "Large" },
  { value: "small", label: "Small" },
  { value: "info", label: "Info" },
  { value: "category", label: "Category" },
];

function valueFieldLabel(discountType: DiscountType): string {
  if (discountType === "percent") return "Discount %";
  if (discountType === "bogo") return "Extra units (optional)";
  return "Amount (₹)";
}

function CouponFormModal({
  kind = "coupon",
  initial,
  onClose,
  onSubmit,
  isLoading,
}: {
  kind?: PromoKind;
  initial?: CouponFormValues;
  onClose: () => void;
  onSubmit: (data: CouponFormValues) => void;
  isLoading: boolean;
}) {
  const isEdit = Boolean(initial);
  const noun = kind === "promotion" ? "promotion" : "coupon";
  const typeOptions = kind === "promotion" ? PROMOTION_TYPES : COUPON_TYPES;
  const [code, setCode] = useState(initial?.code ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [discountType, setDiscountType] = useState<CouponFormValues["discountType"]>(initial?.discountType ?? "percent");
  const [discountValue, setDiscountValue] = useState(initial ? String(initial.discountValue) : "");
  const [minOrder, setMinOrder] = useState(initial?.minOrderAmount ? String(initial.minOrderAmount) : "");
  const [validFrom, setValidFrom] = useState(initial?.validFrom ?? "");
  const [validTo, setValidTo] = useState(initial?.validTo ?? "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const valueOptional = discountType === "free_delivery" || discountType === "bogo";
    if (!code.trim() || (!valueOptional && !discountValue)) return;
    onSubmit({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      discountType,
      discountValue: discountType === "free_delivery" ? 0 : Number(discountValue) || 0,
      minOrderAmount: Number(minOrder) || 0,
      validFrom,
      validTo,
    });
  }

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <span className={styles.modalTitle}>{isEdit ? `Edit ${noun} — ${initial?.code}` : `New ${noun}`}</span>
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
            <select className={styles.formInput} value={discountType} onChange={e => setDiscountType(e.target.value as DiscountType)}>
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          {discountType !== "free_delivery" && (
            <div className={styles.formRow}>
              <label className={styles.formLabel}>{valueFieldLabel(discountType)}{discountType === "bogo" ? "" : " *"}</label>
              <input className={styles.formInput} type="number" min="0" placeholder={discountType === "percent" ? "e.g. 20" : "e.g. 50"} value={discountValue} onChange={e => setDiscountValue(e.target.value)} required={discountType !== "bogo"} />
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
            <Button size="sm" variant="primary" type="submit" isLoading={isLoading}>{isEdit ? "Save changes" : `Create ${noun}`}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function BannerFormModal({
  initial,
  onClose,
  onSubmit,
  isLoading,
}: {
  initial?: BannerFormValues;
  onClose: () => void;
  onSubmit: (data: BannerFormValues) => void;
  isLoading: boolean;
}) {
  const isEdit = Boolean(initial);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [slot, setSlot] = useState(initial?.slot ?? "hero");
  const [link, setLink] = useState(initial?.link ?? "");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [startDate, setStartDate] = useState(initial?.startDate ?? "");
  const [endDate, setEndDate] = useState(initial?.endDate ?? "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) return;
    onSubmit({ title: title.trim(), imageUrl: imageUrl.trim(), slot, link: link.trim(), isActive, startDate, endDate });
  }

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <span className={styles.modalTitle}>{isEdit ? `Edit banner — ${initial?.title}` : "New banner"}</span>
          <button type="button" className={styles.modalClose} onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={submit} className={styles.modalForm}>
          <div className={styles.formRow}>
            <label className={styles.formLabel}>Title *</label>
            <input className={styles.formInput} placeholder="Weekend offers" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className={styles.formRow}>
            <label className={styles.formLabel}>Image URL *</label>
            <input className={styles.formInput} placeholder="https://…" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} required />
          </div>
          {imageUrl.trim() ? <img className={styles.bannerPreview} src={imageUrl.trim()} alt="" /> : null}
          <div className={styles.formRow}>
            <label className={styles.formLabel}>Slot</label>
            <select className={styles.formInput} value={slot} onChange={(e) => setSlot(e.target.value)}>
              {BANNER_SLOTS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <div className={styles.formRow}>
            <label className={styles.formLabel}>Link</label>
            <input className={styles.formInput} placeholder="https:// or /category/…" value={link} onChange={(e) => setLink(e.target.value)} />
          </div>
          <div className={styles.formTwoCol}>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>Starts</label>
              <input className={styles.formInput} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>Ends</label>
              <input className={styles.formInput} type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <label className={styles.checkRow}>
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            Live as soon as the window opens
          </label>
          <div className={styles.modalActions}>
            <Button size="sm" type="button" onClick={onClose}>Cancel</Button>
            <Button size="sm" variant="primary" type="submit" isLoading={isLoading}>{isEdit ? "Save banner" : "Create banner"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PromotionsPage() {
  const [tab, setTab] = useState(TABS[0] ?? "Coupons");
  const [pendingCode, setPendingCode] = useState<string | undefined>(undefined);
  const [pendingBannerId, setPendingBannerId] = useState<string | undefined>(undefined);
  const [view, setView] = useState<ViewMode>("workspace");
  const [showCreate, setShowCreate] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PromoCard | null>(null);
  const [pendingBannerDelete, setPendingBannerDelete] = useState<PromoBanner | null>(null);
  const deleteCoupon = useDeleteCoupon();
  const [editing, setEditing] = useState<PromoCard | null>(null);
  const [editingBanner, setEditingBanner] = useState<PromoBanner | null>(null);
  const [pendingEnd, setPendingEnd] = useState<PromoCard | null>(null);
  const updateCoupon = useUpdateCoupon();
  usePromotionsLive();

  const campaignTab = tab === "Coupons" || tab === "Promotions" || tab === "Analytics";
  const {
    data: campaigns,
    isLoading: campaignsLoading,
    isError: campaignsError,
    refetch: refetchCampaigns,
  } = usePromoCampaigns(campaignTab);
  const coupons = campaigns?.coupons;
  const promotions = campaigns?.promotions;
  const { data: banners, isLoading: bannersLoading, isError: bannersError, refetch: refetchBanners } = useBanners(tab === "Banners");
  const analytics = useMemo(() => {
    const cards = [...(coupons ?? []), ...(promotions ?? [])];
    return cards
      .slice()
      .sort((a, b) => usedCount(b.usage) - usedCount(a.usage))
      .map(promoToRow);
  }, [coupons, promotions]);

  const setStatus = useSetCampaignStatus();
  const createCoupon = useCreateCoupon();
  const createBanner = useCreateBanner();
  const updateBanner = useUpdateBanner();
  const deleteBanner = useDeleteBanner();
  const setBannerActive = useSetBannerActive();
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

  const liveCoupons = (coupons ?? []).filter((c) => c.status?.label === "Live").length;
  const scheduled = [...(coupons ?? []), ...(promotions ?? []), ...(banners ?? [])].filter((item) => item.status?.label === "Scheduled").length;
  const expired = [...(coupons ?? []), ...(promotions ?? [])].filter((item) => item.status?.label === "Expired").length;
  const createLabel = tab === "Banners" ? "New banner" : tab === "Promotions" ? "New promotion" : "New coupon";

  function toggleBanner(banner: PromoBanner) {
    if (!banner.id) return;
    const next = banner.status?.label !== "Live";
    setPendingBannerId(banner.id);
    setBannerActive.mutate(
      { id: banner.id, isActive: next },
      {
        onSuccess: () => pushToast(`${banner.name} ${next ? "activated" : "paused"}`, "success"),
        onError: () => pushToast("Couldn't update this banner", "error"),
        onSettled: () => setPendingBannerId(undefined),
      },
    );
  }

  return (
    <div className={styles.wrap}>
      <KpiStrip moduleId="promotions" kpis={[
        { label: "Active coupons", value: String(liveCoupons) },
        { label: "Scheduled", value: String(scheduled) },
        { label: "Expired", value: String(expired) },
        { label: "Total coupons", value: coupons ? String(coupons.length) : "—" },
        { label: "Total redemptions", value: coupons || promotions ? String([...(coupons ?? []), ...(promotions ?? [])].reduce((sum, card) => sum + usedCount(card.usage), 0)) : "—" },
        { label: "Live promotions", value: String((promotions ?? []).filter((p) => p.status?.label === "Live").length) },
        { label: "Live banners", value: String((banners ?? []).filter((b) => b.status?.label === "Live").length) },
      ]} />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        {(tab === "Coupons" || tab === "Promotions") && <ViewToggle view={view} onChange={setView} />}
        {canEdit && tab !== "Analytics" ? (
          <Button size="sm" variant="primary" onClick={() => setShowCreate(true)}>
            <Plus size={13} /> {createLabel}
          </Button>
        ) : null}
      </div>

      {tab === "Coupons" ? (
        campaignsLoading ? (
          <CardSkeleton />
        ) : campaignsError || !coupons ? (
          <ErrorState message="Couldn't load coupons." onRetry={() => refetchCampaigns()} />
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
        campaignsLoading ? (
          <CardSkeleton />
        ) : campaignsError || !promotions ? (
          <ErrorState message="Couldn't load promotions." onRetry={() => refetchCampaigns()} />
        ) : view === "list" ? (
          <RecordsListTable columns={CONFIG?.columns ?? []} rows={promotions.map(promoToRow)} />
        ) : (
          <CampaignGrid
            kind="promotion"
            cards={promotions}
            canEdit={canEdit}
            pendingCode={pendingCode}
            onToggle={toggle}
            onDelete={setPendingDelete}
            onEdit={setEditing}
            onEnd={setPendingEnd}
          />
        )
      ) : null}

      {tab === "Banners" ? (
        bannersLoading ? (
          <CardSkeleton />
        ) : bannersError || !banners ? (
          <ErrorState message="Couldn't load banners." onRetry={() => refetchBanners()} />
        ) : banners.length === 0 ? (
          <EmptyState title="No banners yet" description="Add a hero, mid, or category banner with an image and a schedule." />
        ) : (
          <div className={styles.bannerGrid}>
            {banners.map((banner) => {
              const isLive = banner.status?.label === "Live";
              const canToggle = TOGGLEABLE_STATUSES.includes(banner.status?.label ?? "");
              return (
                <Card key={banner.id || banner.name} className={styles.bannerCard}>
                  {banner.imageUrl ? (
                    <img className={styles.bannerImage} src={banner.imageUrl} alt="" />
                  ) : (
                    <div className={styles.bannerImageFallback}>No image</div>
                  )}
                  <div className={styles.bannerBody}>
                    <div className={styles.cardTop}>
                      <span className={styles.bannerName}>{banner.name}</span>
                      <Badge label={banner.status?.label} tone={banner.status?.tone} />
                    </div>
                    <div className={styles.meta}>{banner.slot}{banner.link ? ` · ${banner.link}` : ""}</div>
                    <div className={styles.window}>{banner.window}</div>
                    {canEdit && banner.id ? (
                      <div className={styles.actionRow}>
                        {canToggle ? (
                          <Button
                            size="sm"
                            variant={isLive ? "secondary" : "primary"}
                            isLoading={pendingBannerId === banner.id}
                            onClick={() => toggleBanner(banner)}
                          >
                            {isLive ? <Pause size={13} /> : <Play size={13} />}
                            {isLive ? "Pause" : "Activate"}
                          </Button>
                        ) : null}
                        {banner.form ? (
                          <Button size="sm" variant="secondary" onClick={() => setEditingBanner(banner)}>Edit</Button>
                        ) : null}
                        <Button size="sm" variant="danger" onClick={() => setPendingBannerDelete(banner)}>Delete</Button>
                      </div>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>
        )
      ) : null}

      {showCreate && tab !== "Banners" ? (
        <CouponFormModal
          kind={tab === "Promotions" ? "promotion" : "coupon"}
          isLoading={createCoupon.isPending}
          onClose={() => setShowCreate(false)}
          onSubmit={(data) => {
            const isPromotion = tab === "Promotions";
            createCoupon.mutate(
              { ...data, showInSections: isPromotion ? ["PROMOTIONS"] : ["COUPON_LIST"] },
              {
                onSuccess: () => {
                  pushToast(isPromotion ? "Promotion created" : "Coupon created", "success");
                  setShowCreate(false);
                  setTab(isPromotion ? "Promotions" : "Coupons");
                },
                onError: (err) => pushToast((err as Error).message || "Couldn't create this campaign", "error"),
              },
            );
          }}
        />
      ) : null}

      {showCreate && tab === "Banners" ? (
        <BannerFormModal
          isLoading={createBanner.isPending}
          onClose={() => setShowCreate(false)}
          onSubmit={(data) => {
            createBanner.mutate(data, {
              onSuccess: () => { pushToast("Banner created", "success"); setShowCreate(false); },
              onError: (err) => pushToast((err as Error).message || "Couldn't create this banner", "error"),
            });
          }}
        />
      ) : null}

      {editing?.id && editing.form && (
        <CouponFormModal
          key={editing.id}
          kind={editing.kind}
          initial={editing.form}
          isLoading={updateCoupon.isPending}
          onClose={() => setEditing(null)}
          onSubmit={({ code: _code, ...input }: CouponFormValues) => {
            if (!editing.id) return;
            updateCoupon.mutate(
              { id: editing.id, input: { ...input, showInSections: editing.kind === "promotion" ? ["PROMOTIONS"] : ["COUPON_LIST"] } },
              {
                onSuccess: () => { pushToast(`${editing.code} updated`, "success"); setEditing(null); },
                onError: (err) => pushToast((err as Error).message || "Couldn't update this campaign", "error"),
              },
            );
          }}
        />
      )}

      {editingBanner?.id && editingBanner.form ? (
        <BannerFormModal
          key={editingBanner.id}
          initial={editingBanner.form}
          isLoading={updateBanner.isPending}
          onClose={() => setEditingBanner(null)}
          onSubmit={(data) => {
            if (!editingBanner.id) return;
            updateBanner.mutate(
              { id: editingBanner.id, input: data },
              {
                onSuccess: () => { pushToast(`${editingBanner.name} updated`, "success"); setEditingBanner(null); },
                onError: (err) => pushToast((err as Error).message || "Couldn't update this banner", "error"),
              },
            );
          }}
        />
      ) : null}

      {tab === "Analytics" ? (
        campaignsLoading ? (
          <CardSkeleton />
        ) : campaignsError || !analytics ? (
          <ErrorState message="Couldn't load analytics." onRetry={() => refetchCampaigns()} />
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
        title={`Delete ${pendingDelete?.kind === "promotion" ? "promotion" : "coupon"} ${pendingDelete?.code ?? ""}?`}
        description="This removes the campaign. Existing orders are not changed."
        confirmLabel={pendingDelete?.kind === "promotion" ? "Delete promotion" : "Delete coupon"}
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
      <ConfirmDialog
        open={pendingBannerDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingBannerDelete(null);
        }}
        title={`Delete banner ${pendingBannerDelete?.name ?? ""}?`}
        description="This removes the banner from the customer app home sections."
        confirmLabel="Delete banner"
        tone="danger"
        isLoading={deleteBanner.isPending}
        onConfirm={() => {
          if (!pendingBannerDelete?.id) return;
          deleteBanner.mutate(pendingBannerDelete.id, {
            onSuccess: () => {
              pushToast(`${pendingBannerDelete.name} deleted`, "success");
              setPendingBannerDelete(null);
            },
            onError: (err) => pushToast(err instanceof Error ? err.message : "Couldn't delete this banner", "error"),
          });
        }}
      />
    </div>
  );
}
