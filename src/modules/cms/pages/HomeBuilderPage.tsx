import { brand } from "@/brands";
import { useEffect, useMemo, useState } from "react";
import {
  useCreateHomeSection,
  useHomePublishState,
  useHomeSections,
  useMoveSection,
  usePublishHome,
  useRevertHome,
  useRemoveHomeSection,
  useRemoveHomeSlide,
  useSetSectionEnabled,
  useUpdateHomeSection,
} from "@/modules/cms/hooks/useHomeSections";
import { HomeBuilderComposer } from "@/modules/cms/pages/HomeBuilderComposer";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { HomeBuilderInput, HomeSection } from "@/types/homeSection";
import type { WorkspaceRow } from "@/types/common";
import styles from "./HomeBuilderPage.module.css";

const SURFACES: HomeSection["surface"][] = ["Customer app home", "Web app home"];

const PALETTE = [
  "Hero banner",
  "Strip banner",
  "Scroll banner",
  "Category carousel",
  "Product carousel",
  "Collection",
  "Promotional card",
  "Content block",
  "Announcement",
  "Image",
  "Text",
];

const DETAIL_ACTIONS = [
  "Edit",
  "Move up",
  "Move down",
  "Enable section",
  "Disable section",
  "Preview on device",
  "Publish now",
  "Remove section",
];

const APP_TABS = ["Home", "Search", "Cart", "Account"];

function previewKind(component: string): "hero" | "scroll" | "strip" | "categories" | "products" | "text" | "block" {
  if (/hero/i.test(component)) return "hero";
  if (/scroll/i.test(component)) return "scroll";
  if (/strip|promotional/i.test(component)) return "strip";
  if (/category/i.test(component)) return "categories";
  if (/product|collection/i.test(component)) return "products";
  if (/announcement|^text$/i.test(component)) return "text";
  return "block";
}

function isBannerComponent(component: string) {
  const kind = previewKind(component);
  return kind === "hero" || kind === "scroll" || kind === "strip";
}

function rupee(value: number) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

function isLiveSection(section: HomeSection) {
  const label = section.status?.label;
  return label !== "Disabled" && label !== "Draft";
}

function PreviewSection({
  section,
  variant,
  selected,
  onSelect,
}: {
  section: HomeSection;
  variant: "app" | "web";
  selected: boolean;
  onSelect: (section: HomeSection) => void;
}) {
  const kind = previewKind(section.component);
  const slides = (section.slides ?? []).filter((slide) => slide.imageUrl);
  const items = section.items ?? [];
  const more =
    section.itemCount && section.itemCount > (kind === "products" || kind === "categories" ? items.length : slides.length)
      ? `Showing ${kind === "products" || kind === "categories" ? items.length : slides.length} of ${section.itemCount}`
      : "";

  return (
    <button
      type="button"
      className={styles.previewHit}
      data-selected={selected}
      onClick={() => onSelect(section)}
    >
      {kind === "text" ? (
        <div className={styles.previewAnnounce}>
          <div className={styles.previewStripName}>{section.section}</div>
          <div className={styles.previewStripBound}>{section.text || section.boundContent}</div>
        </div>
      ) : null}

      {kind === "strip" || kind === "hero" || kind === "scroll" ? (
        <div>
          <div className={styles.previewCarouselName}>{section.section}</div>
          {slides.length === 0 ? (
            <div className={styles.previewEmpty}>Upload a banner to show it here</div>
          ) : (
            <div className={styles.bannerRow} data-mode={kind === "scroll" ? "scroll" : "full"}>
              {slides.map((slide) => (
                <figure key={slide.id} className={styles.bannerFigure} data-variant={variant} data-tall={kind === "hero" ? "true" : "false"}>
                  <img src={slide.imageUrl} alt={slide.title} />
                  {slides.length > 1 ? <figcaption>{slide.title}</figcaption> : null}
                </figure>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {kind === "categories" || kind === "products" ? (
        <div>
          <div className={styles.previewCarouselName}>
            {section.section}
            {section.itemCount ? <span className={styles.previewCount}>{section.itemCount}</span> : null}
          </div>
          {items.length === 0 ? (
            <div className={styles.previewEmpty}>
              {kind === "categories" ? "No categories to show." : "No products in this section."}
            </div>
          ) : (
            <div className={styles.previewCarouselTiles}>
              {items.map((item) => (
                <div key={item.id} className={styles.previewTile} data-variant={variant} data-round={kind === "categories"}>
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt="" className={kind === "categories" ? styles.previewCatImage : styles.previewTileImage} />
                  ) : (
                    <div className={kind === "categories" ? styles.previewCatImage : styles.previewTileBox} data-variant={variant} />
                  )}
                  <div className={styles.previewTileName}>{item.title}</div>
                  {kind === "products" && typeof item.price === "number" ? (
                    <div className={styles.previewTilePrice}>
                      {rupee(item.price)}
                      {typeof item.mrp === "number" && item.mrp > item.price ? (
                        <span className={styles.previewTileMrp}>{rupee(item.mrp)}</span>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
          {more ? <div className={styles.previewMore}>{more}</div> : null}
        </div>
      ) : null}

      {kind === "block" ? (
        <div className={styles.previewBlock}>
          {slides.length > 0 ? (
            <div className={styles.bannerRow} data-mode="full">
              {slides.map((slide) => (
                <figure key={slide.id} className={styles.bannerFigure} data-variant={variant}>
                  <img src={slide.imageUrl} alt={slide.title} />
                </figure>
              ))}
            </div>
          ) : section.imageUrl ? (
            <img src={section.imageUrl} alt="" className={styles.previewBlockImage} />
          ) : null}
          <div className={styles.previewBlockName}>{section.section}</div>
          <div className={styles.previewBlockBound}>{section.text || section.boundContent}</div>
        </div>
      ) : null}
    </button>
  );
}

export function HomeBuilderPage() {
  const { data: sections, isLoading, isError, refetch } = useHomeSections();
  const [surface, setSurface] = useState<HomeSection["surface"]>(SURFACES[0] as HomeSection["surface"]);
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [view, setView] = useState<ViewMode>("workspace");
  const [composer, setComposer] = useState<{ component: string; section?: HomeSection } | null>(null);
  const [pendingRemoveSection, setPendingRemoveSection] = useState<HomeSection | null>(null);
  const [pendingRemoveSlide, setPendingRemoveSlide] = useState<{ section: HomeSection; bannerId: string; title: string } | null>(null);
  const setEnabled = useSetSectionEnabled();
  const moveSection = useMoveSection();
  const createSection = useCreateHomeSection();
  const updateSection = useUpdateHomeSection();
  const removeSection = useRemoveHomeSection();
  const removeSlide = useRemoveHomeSlide();
  const { data: publishState } = useHomePublishState();
  const publishHome = usePublishHome();
  const revertHome = useRevertHome();
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [confirmRevert, setConfirmRevert] = useState(false);
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  /** After the first publish, builder edits are drafts until someone publishes them. */
  const drafting = Boolean(publishState?.published);
  const savedNote = (name: string, liveText: string) =>
    drafting ? `${name} saved as a draft. Publish the home page to show it to customers.` : liveText;

  const ordered = useMemo(
    () => [...(sections ?? [])].sort((a, b) => a.order - b.order),
    [sections]
  );
  const live = useMemo(() => ordered.filter(isLiveSection), [ordered]);

  useEffect(() => {
    if (ordered.length > 0 && !ordered.some((s) => s.id === selectedId)) setSelectedId(ordered[0]!.id);
  }, [ordered, selectedId]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !sections) return <ErrorState message="Couldn't load home sections." onRetry={() => refetch()} />;

  const enabled = sections.filter((s) => s.status?.label === "Enabled").length;
  const disabled = sections.filter((s) => s.status?.label === "Disabled").length;
  const pending = sections.filter((s) => s.status?.label === "Pending approval").length;
  const canEdit = can("cms-home", "edit");
  const selected = ordered.find((s) => s.id === selectedId) ?? ordered[0];
  const categoryItems = live.find((section) => /category/i.test(section.component))?.items ?? [];

  function selectSection(section: HomeSection) {
    setSelectedId(section.id);
  }

  function fail(error: unknown) {
    pushToast(error instanceof Error ? error.message : "Couldn't update the home page", "error");
  }

  function publish(input: HomeBuilderInput) {
    const editing = composer?.section;
    if (editing) {
      updateSection.mutate(
        { id: editing.id, input },
        {
          onSuccess: (saved) => {
            setSelectedId(saved.id);
            setComposer(null);
            pushToast(savedNote(saved.section, `${saved.section} is live on the customer app and the web home`), "success");
          },
          onError: fail,
        },
      );
      return;
    }
    createSection.mutate(input, {
      onSuccess: (saved) => {
        setSelectedId(saved.id);
        setComposer(null);
        pushToast(savedNote(saved.section, `${saved.section} is live on the customer app and the web home`), "success");
      },
      onError: fail,
    });
  }

  function runDetailAction(label: string, section: HomeSection) {
    if (label === "Preview on device") {
      setSurface((current) => (current === "Web app home" ? "Customer app home" : "Web app home"));
      return;
    }
    if (label === "Edit") {
      setComposer({ component: section.component, section });
      return;
    }
    if (label === "Move up" || label === "Move down") {
      moveSection.mutate(
        { id: section.id, direction: label === "Move up" ? "up" : "down" },
        { onSuccess: () => pushToast(`${section.section} moved`, "success"), onError: fail },
      );
      return;
    }
    if (label === "Enable section" || label === "Disable section" || label === "Publish now") {
      const wantEnabled = label !== "Disable section";
      setEnabled.mutate(
        { id: section.id, enabled: wantEnabled },
        {
          onSuccess: () =>
            pushToast(
              savedNote(
                section.section,
                wantEnabled ? `${section.section} is live on both homes` : `${section.section} hidden on both homes`,
              ),
              "success",
            ),
          onError: fail,
        },
      );
      return;
    }
    if (label === "Remove section") setPendingRemoveSection(section);
  }

  return (
    <div className={styles.wrap}>
      <Card className={`${styles.hintCard} ${styles.publishBar}`}>
        <div className={styles.publishInfo}>
          <p className={styles.hint}>
            Customer app home shows the phone. Web app home shows the browser. Both use the same sections, banners, categories, and products.
          </p>
          <p className={styles.publishMeta} data-testid="home-last-published">
            {publishState?.published
              ? `Last published ${formatPublishedAt(publishState.lastPublishedAt)}${
                  publishState.lastPublishedBy ? ` by ${publishState.lastPublishedBy}` : ""
                } · version ${publishState.version}`
              : "Last published: never. Customers see the builder as you edit it until the first publish."}
            {publishState?.published && publishState.hasUnpublishedChanges ? (
              <span className={styles.draftBadge}>Unpublished changes</span>
            ) : null}
          </p>
        </div>
        {can("cms-home", "publish") ? (
          <div className={styles.publishActions}>
            <Button
              size="sm"
              variant="secondary"
              disabled={!publishState?.published || !publishState.hasUnpublishedChanges}
              onClick={() => setConfirmRevert(true)}
            >
              Revert to Last Published
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!publishState || (publishState.published && !publishState.hasUnpublishedChanges)}
              onClick={() => setConfirmPublish(true)}
            >
              Publish Home Page
            </Button>
          </div>
        ) : null}
      </Card>

      <KpiStrip
        moduleId="cms-home"
        kpis={[
          { value: String(sections.length), label: "Home sections" },
          { value: String(enabled), label: "Enabled" },
          { value: String(disabled), label: "Disabled" },
          { value: String(pending), label: "Pending approval", color: pending ? "var(--amber-tx)" : undefined },
          { value: String(live.length), label: "Live on both homes" },
          { value: String(ordered.filter((section) => section.imageUrl).length), label: "With images" },
        ]}
      />

      <div className={styles.tabs}>
        {SURFACES.map((s) => (
          <button
            key={s}
            type="button"
            className={styles.tabChip}
            data-active={s === surface}
            onClick={() => setSurface(s)}
          >
            {s}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        <ViewToggle view={view} onChange={setView} />
      </div>

      {view === "list" ? (
        <RecordsListTable
          columns={["Section", "Component", "Bound content", "Surface", "Author", "Order", "Updated", "Status"]}
          rows={ordered.map(
            (s): WorkspaceRow => [
              s.section,
              s.component,
              s.boundContent,
              s.surface,
              s.author,
              String(s.order),
              s.updated,
              s.status,
            ]
          )}
          onRowClick={(i) => {
            setSelectedId(ordered[i]!.id);
            setView("workspace");
          }}
        />
      ) : (
      <div className={styles.board}>
        <div className={styles.leftCol}>
          <Card className={styles.paletteCard}>
            <div className={styles.cardLabel}>Add a component</div>
            <div className={styles.palette}>
              {PALETTE.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={styles.paletteItem}
                  disabled={!canEdit}
                  onClick={() => setComposer({ component: name })}
                >
                  <span className={styles.paletteItemPlus}>+</span>
                  {name}
                </button>
              ))}
            </div>
          </Card>

          <Card className={styles.sectionsCard}>
            <div className={styles.cardLabel}>Sections in order</div>
            <div className={styles.sectionsList}>
              {ordered.map((section, i) => (
                <button
                  key={section.id}
                  type="button"
                  className={styles.sectionRow}
                  data-selected={section.id === selected?.id}
                  onClick={() => setSelectedId(section.id)}
                >
                  <span className={styles.sectionOrder}>{i + 1}</span>
                  <span className={styles.sectionName}>{section.section}</span>
                  <span className={styles.sectionDot} data-on={section.status?.label !== "Disabled"} />
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className={styles.previewStage} data-surface={surface === "Web app home" ? "web" : "app"}>
          {surface === "Customer app home" ? (
          <div className={styles.device} id="app-preview">
            <div className={styles.deviceHead}>
              <span className={styles.liveDot} />
              <span className={styles.deviceTitle}>Customer app</span>
            </div>
            <div className={styles.phone}>
              <div className={styles.phoneNotch}>
                <div className={styles.phoneNotchPill} />
              </div>
              <div className={styles.phoneScreen}>
                <div className={styles.phoneHeader}>
                  <div>
                    <div className={styles.phoneHeaderLabel}>Deliver to</div>
                    <div className={styles.phoneHeaderValue}>Delivery address</div>
                  </div>
                  <div className={styles.phoneHeaderAvatar} />
                </div>
                <div className={styles.appSearch}>Search vegetables, milk, snacks</div>
                <div className={styles.phoneBody}>
                  {live.length === 0 ? (
                    <div className={styles.previewEmpty}>No live sections on the customer app.</div>
                  ) : (
                    live.map((section) => (
                      <PreviewSection
                        key={section.id}
                        section={section}
                        variant="app"
                        selected={section.id === selected?.id}
                        onSelect={selectSection}
                      />
                    ))
                  )}
                </div>
                <div className={styles.appTabs}>
                  {APP_TABS.map((tab) => (
                    <span key={tab} className={styles.appTab} data-on={tab === "Home"}>
                      {tab}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className={styles.previewCaption}>Phone · disabled and draft sections stay hidden</div>
          </div>
          ) : (
          <div className={styles.device} id="web-preview">
            <div className={styles.deviceHead}>
              <span className={styles.liveDot} />
              <span className={styles.deviceTitle}>Web app</span>
            </div>
            <div className={styles.browser}>
              <div className={styles.browserBar}>
                <span className={styles.browserDots}>
                  <i />
                  <i />
                  <i />
                </span>
                <span className={styles.browserUrl}>{brand.storefrontHost}</span>
              </div>
              <div className={styles.webHeader}>
                <span className={styles.webLogo}>S</span>
                <span className={styles.webLoc}>
                  <span>Delivery</span>
                  Address
                </span>
                <span className={styles.webSearch}>Search for products</span>
                <span className={styles.webCart}>Cart</span>
              </div>
              <div className={styles.webBody}>
                <aside className={styles.webSidebar}>
                  <div className={styles.webSideTitle}>Categories</div>
                  {categoryItems.length === 0 ? (
                    <div className={styles.webCat}>All categories</div>
                  ) : (
                    categoryItems.map((item) => (
                      <div key={item.id} className={styles.webCat}>
                        {item.imageUrl ? <img src={item.imageUrl} alt="" className={styles.webCatImg} /> : <span className={styles.webCatDot} />}
                        {item.title}
                      </div>
                    ))
                  )}
                </aside>
                <div className={styles.webMain}>
                  {live.length === 0 ? (
                    <div className={styles.previewEmpty}>No live sections on the web app.</div>
                  ) : (
                    live.map((section) => (
                      <PreviewSection
                        key={section.id}
                        section={section}
                        variant="web"
                        selected={section.id === selected?.id}
                        onSelect={selectSection}
                      />
                    ))
                  )}
                </div>
                <aside className={styles.webRail}>
                  <div className={styles.webWelcome}>
                    <div className={styles.webWelcomeName}>Welcome</div>
                    <div className={styles.webWelcomeSub}>Sign in for faster checkout</div>
                  </div>
                  <div className={styles.webOffer}>
                    <div className={styles.webOfferName}>Offers</div>
                    <div className={styles.webOfferSub}>Coupons on this order</div>
                  </div>
                </aside>
              </div>
            </div>
            <div className={styles.previewCaption}>Desktop · category rail and offers sit beside the sections</div>
          </div>
          )}
        </div>

        {selected ? (
          <Card className={styles.detailCol}>
            <div className={styles.cardLabel}>Selected section</div>
            <div className={styles.detailName}>{selected.section}</div>
            <div className={styles.fieldsList}>
              <div className={styles.fieldRow}>
                <span className={styles.fieldLabel}>Component</span>
                <span className={styles.fieldValue}>{selected.component}</span>
              </div>
              <div className={styles.fieldRow}>
                <span className={styles.fieldLabel}>Bound content</span>
                <span className={styles.fieldValue}>{selected.boundContent}</span>
              </div>
              <div className={styles.fieldRow}>
                <span className={styles.fieldLabel}>Shows on</span>
                <span className={styles.fieldValue}>Customer app + Web</span>
              </div>
              <div className={styles.fieldRow}>
                <span className={styles.fieldLabel}>Author</span>
                <span className={styles.fieldValue}>{selected.author}</span>
              </div>
              <div className={styles.fieldRow}>
                <span className={styles.fieldLabel}>Order</span>
                <span className={styles.fieldValue}>{selected.order}</span>
              </div>
              <div className={styles.fieldRow}>
                <span className={styles.fieldLabel}>Updated</span>
                <span className={styles.fieldValue}>{selected.updated}</span>
              </div>
              <div className={styles.fieldRow}>
                <span className={styles.fieldLabel}>Status</span>
                <span className={styles.fieldValue}>{selected.status?.label}</span>
              </div>
            </div>

            {selected.slides && selected.slides.length > 0 ? (
              <div className={styles.slideList}>
                {selected.slides.map((slide) => (
                  <div key={slide.id} className={styles.slideRow}>
                    {slide.imageUrl ? <img src={slide.imageUrl} alt="" className={styles.slideThumb} /> : null}
                    <span className={styles.slideTitle}>{slide.title}</span>
                    {canEdit ? (
                      <button
                        type="button"
                        className={styles.slideRemove}
                        onClick={() => setPendingRemoveSlide({ section: selected, bannerId: slide.id, title: slide.title })}
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}

            {canEdit ? (
              <div className={styles.detailActions}>
                {DETAIL_ACTIONS.map((label) => (
                  <button
                    key={label}
                    type="button"
                    className={styles.detailActionBtn}
                    data-primary={/publish|approve/i.test(label)}
                    onClick={() => runDetailAction(label, selected)}
                  >
                    {label === "Edit" ? (isBannerComponent(selected.component) ? "Edit banner" : "Edit section") : label}
                  </button>
                ))}
              </div>
            ) : null}
          </Card>
        ) : null}
      </div>
      )}

      <HomeBuilderComposer
        open={Boolean(composer)}
        component={composer?.component || "Hero banner"}
        section={composer?.section}
        onOpenChange={(open) => {
          if (!open) setComposer(null);
        }}
        pending={createSection.isPending || updateSection.isPending}
        onSubmit={publish}
      />

      <ConfirmDialog
        open={pendingRemoveSection !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRemoveSection(null);
        }}
        title={`Remove ${pendingRemoveSection?.section ?? "section"}?`}
        description={
          drafting
            ? "This removes the section from the draft. Customers keep seeing it until you publish."
            : "This takes the section off the customer app home and the web home immediately."
        }
        confirmLabel="Remove section"
        tone="danger"
        isLoading={removeSection.isPending}
        onConfirm={() => {
          const section = pendingRemoveSection;
          if (!section) return;
          removeSection.mutate(section.id, {
            onSuccess: () => {
              pushToast(savedNote(section.section, `${section.section} removed from both homes`), "success");
              setPendingRemoveSection(null);
            },
            onError: fail,
          });
        }}
      />

      <ConfirmDialog
        open={pendingRemoveSlide !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRemoveSlide(null);
        }}
        title={`Remove banner ${pendingRemoveSlide?.title ?? ""}?`}
        description={`This removes the banner from ${pendingRemoveSlide?.section.section ?? "the section"} ${
          drafting ? "in the draft; customers keep seeing it until you publish." : "on both homes immediately."
        }`}
        confirmLabel="Remove banner"
        tone="danger"
        isLoading={removeSlide.isPending}
        onConfirm={() => {
          const target = pendingRemoveSlide;
          if (!target) return;
          removeSlide.mutate(
            { sectionId: target.section.id, bannerId: target.bannerId },
            {
              onSuccess: () => {
                pushToast(savedNote("Banner removal", "Banner removed from both homes"), "success");
                setPendingRemoveSlide(null);
              },
              onError: fail,
            },
          );
        }}
      />

      <ConfirmDialog
        open={confirmPublish}
        onOpenChange={setConfirmPublish}
        title="Publish home page?"
        description={`Customers on the app and the web home will see the ${live.length} enabled section(s) exactly as they are in the builder now.`}
        confirmLabel="Publish"
        isLoading={publishHome.isPending}
        onConfirm={() =>
          publishHome.mutate(undefined, {
            onSuccess: (state) => {
              pushToast(`Home page published (version ${state.version}). Changes are live on both homes.`, "success");
              setConfirmPublish(false);
            },
            onError: fail,
          })
        }
      />

      <ConfirmDialog
        open={confirmRevert}
        onOpenChange={setConfirmRevert}
        title="Revert to last published?"
        description={`All unpublished edits are discarded and the builder goes back to version ${publishState?.version ?? ""}, published ${formatPublishedAt(publishState?.lastPublishedAt ?? null)}. This can't be undone.`}
        confirmLabel="Revert"
        tone="danger"
        isLoading={revertHome.isPending}
        onConfirm={() =>
          revertHome.mutate(undefined, {
            onSuccess: (state) => {
              pushToast(`Unpublished edits discarded. The builder matches version ${state.version} again.`, "success");
              setConfirmRevert(false);
            },
            onError: fail,
          })
        }
      />
    </div>
  );
}

function formatPublishedAt(iso: string | null): string {
  if (!iso) return "never";
  return new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true });
}
