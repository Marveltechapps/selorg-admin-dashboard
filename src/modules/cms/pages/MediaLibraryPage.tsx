import { useMemo, useState } from "react";
import { Image as ImageIcon, FileVideo, Shapes, Archive } from "lucide-react";
import { useMediaAssets, useArchiveAsset } from "@/modules/cms/hooks/useMedia";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { FlowStrip } from "@/components/workspace/FlowStrip";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import styles from "./MediaLibraryPage.module.css";

const TABS = ["All assets", "Banners", "Product & recipe", "App help", "Unused", "Archived"];

const FLOW = ["Uploaded", "Tagged", "Approved", "In use", "Archived"].map((label) => ({ label, actor: "" }));
const FLOW_AT = 3;

function formatIcon(format: string) {
  if (format === "SVG") return Shapes;
  if (format === "MP4") return FileVideo;
  return ImageIcon;
}

export function MediaLibraryPage() {
  const { data: assets, isLoading, isError, refetch } = useMediaAssets();
  const [tab, setTab] = useState(TABS[0] as string);
  const archive = useArchiveAsset();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const filtered = useMemo(() => {
    if (!assets) return [];
    if (tab === "All assets") return assets;
    if (tab === "Unused") return assets.filter((a) => a.status.label === "Unused" || a.categories.includes("Unused"));
    if (tab === "Archived") return assets.filter((a) => a.status.label === "Archived" || a.categories.includes("Archived"));
    return assets.filter((a) => a.categories.includes(tab));
  }, [assets, tab]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !assets) return <ErrorState message="Couldn't load media." onRetry={() => refetch()} />;

  const inUse = assets.filter((a) => a.status.label === "In use").length;
  const unused = assets.filter((a) => a.status.label === "Unused").length;
  const awaiting = assets.filter((a) => a.status.label === "Awaiting approval").length;
  const archived = assets.filter((a) => a.status.label === "Archived" || a.categories.includes("Archived")).length;
  const canEdit = can("cms-media", "edit");

  return (
    <div className={styles.wrap}>
      <Card className={styles.hintCard}>
        <p className={styles.hint}>
          Every image, vector and video used across the five surfaces — with where each asset is in use.
        </p>
      </Card>

      <KpiStrip
        moduleId="cms-media"
        kpis={[
          { value: String(assets.length), label: "Assets" },
          { value: String(inUse), label: "In use" },
          { value: String(unused), label: "Unused" },
          { value: String(archived), label: "Archived" },
          { value: "1.4 GB", label: "Storage" },
          { value: String(awaiting), label: "Awaiting approval", color: awaiting ? "var(--amber-tx)" : undefined },
        ]}
      />

      <Card className={styles.flowCard}>
        <FlowStrip flow={FLOW} activeIndex={FLOW_AT} />
      </Card>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`No assets in "${tab}"`} />
      ) : (
        <div className={styles.grid}>
          {filtered.map((asset) => {
            const Icon = formatIcon(asset.format);
            return (
              <Card key={asset.id} className={styles.card}>
                <div className={styles.swatch} data-format={asset.format}>
                  <Icon size={22} strokeWidth={1.6} />
                </div>
                <div className={styles.cardBody}>
                  <div className={styles.filename}>{asset.filename}</div>
                  <div className={styles.meta}>
                    {asset.format} · {asset.dimensions}
                  </div>
                  <div className={styles.usedIn}>{asset.usedIn}</div>
                  <div className={styles.footer}>
                    <span className={styles.uploader}>
                      {asset.uploadedBy} · {asset.size}
                    </span>
                    <Badge label={asset.status.label} tone={asset.status.tone} />
                  </div>
                  {canEdit && asset.status.label !== "Archived" ? (
                    <button
                      type="button"
                      className={styles.archiveBtn}
                      onClick={() =>
                        archive.mutate(asset.id, { onSuccess: () => pushToast(`${asset.filename} archived`, "success") })
                      }
                    >
                      <Archive size={12} /> Archive
                    </button>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
