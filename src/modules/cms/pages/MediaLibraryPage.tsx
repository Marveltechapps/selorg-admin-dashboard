import { useMemo, useRef, useState } from "react";
import { Image as ImageIcon, FileVideo, Shapes, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useMediaAssets, useUpdateAsset, useReplaceAsset, useDeleteAsset } from "@/modules/cms/hooks/useMedia";
import { homeSectionService } from "@/services/cms";
import type { MediaAsset } from "@/types/mediaAsset";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import styles from "./MediaLibraryPage.module.css";

const TABS = ["All assets", "Banners", "Product & recipe", "App help", "Unused", "Archived"];

function formatIcon(format: string) {
  if (format === "SVG") return Shapes;
  if (format === "MP4") return FileVideo;
  return ImageIcon;
}

export function MediaLibraryPage() {
  const { data: assets, isLoading, isError, refetch } = useMediaAssets();
  const [tab, setTab] = useState(TABS[0] as string);
  const [editing, setEditing] = useState<MediaAsset | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [deleting, setDeleting] = useState<MediaAsset | null>(null);
  const [replacing, setReplacing] = useState<MediaAsset | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const updateAsset = useUpdateAsset();
  const replaceAsset = useReplaceAsset();
  const deleteAsset = useDeleteAsset();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!assets) return [];
    const byTab =
      tab === "All assets" ? assets
      : tab === "Unused" ? assets.filter((a) => a.status.label === "Unused" || a.categories.includes("Unused"))
      : tab === "Archived" ? assets.filter((a) => a.status.label === "Archived" || a.categories.includes("Archived"))
      : assets.filter((a) => a.categories.includes(tab));
    const term = search.trim().toLowerCase();
    if (!term) return byTab;
    return byTab.filter((a) => [a.filename, a.usedIn, a.format].some((value) => value.toLowerCase().includes(term)));
  }, [assets, tab, search]);

  if (isLoading) return <CardSkeleton />;
  if (isError || !assets) return <ErrorState message="Couldn't load media." onRetry={() => refetch()} />;

  const inUse = assets.filter((a) => a.status.label === "In use").length;
  const unused = assets.filter((a) => a.status.label === "Unused").length;
  const awaiting = assets.filter((a) => a.status.label === "Awaiting approval").length;
  const archived = assets.filter((a) => a.status.label === "Archived" || a.categories.includes("Archived")).length;
  const canEdit = can("cms-media", "edit");

  function openEdit(asset: MediaAsset) {
    setEditing(asset);
    setEditTitle(asset.filename);
  }

  function saveEdit() {
    if (!editing || !editTitle.trim()) return;
    updateAsset.mutate(
      { id: editing.id, input: { title: editTitle.trim(), currentUrl: editing.imageUrl } },
      {
        onSuccess: () => {
          pushToast(`${editTitle.trim()} updated`, "success");
          setEditing(null);
        },
        onError: (err) => pushToast(err instanceof Error ? err.message : "Couldn't update that asset", "error"),
      },
    );
  }

  function startReplace(asset: MediaAsset) {
    setReplacing(asset);
    fileRef.current?.click();
  }

  async function onReplaceFile(file: File | undefined) {
    const asset = replacing;
    setReplacing(null);
    if (fileRef.current) fileRef.current.value = "";
    if (!file || !asset) return;
    try {
      const imageUrl = await homeSectionService.uploadImage(file);
      replaceAsset.mutate(
        { id: asset.id, input: { imageUrl, currentUrl: asset.imageUrl } },
        {
          onSuccess: () => pushToast(`${asset.filename} replaced`, "success"),
          onError: (err) => pushToast(err instanceof Error ? err.message : "Couldn't replace that file", "error"),
        },
      );
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Couldn't upload that file", "error");
    }
  }

  function confirmDelete() {
    if (!deleting || deleteAsset.isPending) return;
    const asset = deleting;
    const uses = asset.usageCount ?? 0;
    deleteAsset.mutate(
      { id: asset.id, currentUrl: asset.imageUrl },
      {
        onSuccess: () => {
          pushToast(
            uses ? `${asset.filename} deleted and removed from ${uses} record${uses === 1 ? "" : "s"}` : `${asset.filename} deleted`,
            "success",
          );
          setDeleting(null);
        },
        onError: (err) => pushToast(err instanceof Error ? err.message : "Couldn't delete that asset", "error"),
      },
    );
  }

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
          { value: String(awaiting), label: "Awaiting approval", color: awaiting ? "var(--amber-tx)" : undefined },
        ]}
      />

      <input
        ref={fileRef}
        type="file"
        accept="image/*,video/mp4,.svg"
        hidden
        onChange={(event) => void onReplaceFile(event.target.files?.[0])}
      />

      <div className={styles.toolbar}>
        <div className={styles.tabs}>
          {TABS.map((t) => (
            <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <Input
          className={styles.search}
          type="search"
          placeholder="Search by file name or where it's used"
          aria-label="Search media"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={search.trim() ? `No assets match "${search.trim()}"` : `No assets in "${tab}"`} />
      ) : (
        <div className={styles.grid}>
          {filtered.map((asset) => {
            const Icon = formatIcon(asset.format);
            return (
              <Card key={asset.id} className={styles.card}>
                <div className={styles.swatch} data-format={asset.format}>
                  {asset.imageUrl ? <img src={asset.imageUrl} alt="" /> : <Icon size={22} strokeWidth={1.6} />}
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
                  {canEdit ? (
                    <div className={styles.actions}>
                      <button type="button" className={styles.actionBtn} onClick={() => openEdit(asset)}>
                        <Pencil size={12} /> Edit
                      </button>
                      <button type="button" className={styles.actionBtn} onClick={() => startReplace(asset)}>
                        <RefreshCw size={12} /> Replace
                      </button>
                      <button type="button" className={styles.actionBtn} data-danger="true" onClick={() => setDeleting(asset)}>
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => { if (!open) setEditing(null); }}
        title="Edit asset"
        description={editing ? editing.usedIn : undefined}
        footer={
          <>
            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            <Button size="sm" variant="primary" isLoading={updateAsset.isPending} onClick={saveEdit}>Save</Button>
          </>
        }
      >
        <FieldLabel>Name</FieldLabel>
        <Input value={editTitle} onChange={(event) => setEditTitle(event.target.value)} />
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => { if (!open) setDeleting(null); }}
        title="Delete this asset?"
        description={
          !deleting ? undefined
          : deleting.usageCount
            ? `${deleting.filename} is used by ${deleting.usageCount} record${deleting.usageCount === 1 ? "" : "s"} (${deleting.usedIn}). Deleting removes it from all of them, and home promo blocks that only show this image are removed too. This can't be undone.`
            : `${deleting.filename} isn't used anywhere. It will be permanently deleted.`
        }
        confirmLabel="Delete"
        tone="danger"
        isLoading={deleteAsset.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
