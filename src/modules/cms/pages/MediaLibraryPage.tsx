import { useEffect, useMemo, useRef, useState } from "react";
import { Image as ImageIcon, FileVideo, Shapes, Pencil, RefreshCw, Trash2, Upload } from "lucide-react";
import { useMediaAssets, useUpdateAsset, useReplaceAsset, useDeleteAsset, useUploadAsset } from "@/modules/cms/hooks/useMedia";
import { mediaService } from "@/services/cms";
import {
  isVideoFormat,
  PLAYBACK_DEFAULTS,
  type MediaAsset,
  type VideoPlayMode,
  type VideoPlayback,
} from "@/types/mediaAsset";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input, FieldLabel } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import styles from "./MediaLibraryPage.module.css";

const TABS = ["All assets", "Banners", "Product & recipe", "App help", "Unused", "Archived"];
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,video/ogg,.mp4,.webm,.mov,.m4v,.ogv";
const PLAY_LABEL: Record<VideoPlayMode, string> = {
  autoplay: "Auto play",
  click: "Click to play",
  hover: "Hover to play",
};
const PLAY_HELP: Record<VideoPlayMode, string> = {
  autoplay: "Starts as soon as the video is on screen. Mute it so every browser can start it, or leave the sound on.",
  click: "Shows the opening frame until someone presses play.",
  hover: "Plays while the pointer is over the video, then returns to the opening frame.",
};

function formatIcon(format: string) {
  if (isVideoFormat(format) || format === "YOUTUBE") return FileVideo;
  if (format === "SVG") return Shapes;
  return ImageIcon;
}

function isVideoFile(file: File | null): boolean {
  if (!file) return false;
  if (file.type.startsWith("video/")) return true;
  return /\.(mp4|webm|mov|m4v|ogv|ogg)$/i.test(file.name);
}

function PlaybackFields({
  value,
  onChange,
}: {
  value: VideoPlayback;
  onChange: (next: VideoPlayback) => void;
}) {
  function setMode(mode: string) {
    const next = PLAYBACK_DEFAULTS[mode as VideoPlayMode] ?? PLAYBACK_DEFAULTS.click;
    onChange({ ...next });
  }

  return (
    <div className={styles.playback}>
      <FieldLabel>Playback</FieldLabel>
      <Select
        aria-label="Playback"
        value={value.mode}
        onValueChange={setMode}
        options={[
          { value: "autoplay", label: "Auto play" },
          { value: "click", label: "Click to play" },
          { value: "hover", label: "Hover to play" },
        ]}
      />
      <p className={styles.help}>{PLAY_HELP[value.mode]}</p>
      <div className={styles.checks}>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={value.muted}
            onChange={(event) => onChange({ ...value, muted: event.target.checked })}
          />
          Muted
        </label>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={value.loop}
            onChange={(event) => onChange({ ...value, loop: event.target.checked })}
          />
          Loop
        </label>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={value.controls}
            onChange={(event) => onChange({ ...value, controls: event.target.checked })}
          />
          Show controls
        </label>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={value.playsInline}
            onChange={(event) => onChange({ ...value, playsInline: event.target.checked })}
          />
          Play inline on mobile
        </label>
      </div>
    </div>
  );
}

function VideoPreview({ src, playback }: { src: string; playback: VideoPlayback }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || playback.mode !== "autoplay") return;
    video.muted = playback.muted;
    void video.play().catch(() => {
      if (playback.muted) return;
      video.muted = true;
      void video.play().catch(() => undefined);
    });
  }, [src, playback.mode, playback.muted]);

  return (
    <video
      key={`${src}-${playback.mode}-${playback.loop}-${playback.controls}-${playback.muted}`}
      ref={ref}
      className={styles.preview}
      src={src}
      muted={playback.muted}
      loop={playback.loop}
      controls={playback.controls}
      autoPlay={playback.mode === "autoplay"}
      playsInline={playback.playsInline}
      preload="metadata"
      onMouseEnter={() => {
        if (playback.mode === "hover") void ref.current?.play();
      }}
      onMouseLeave={() => {
        const video = ref.current;
        if (playback.mode !== "hover" || !video) return;
        video.pause();
        video.currentTime = 0;
      }}
    />
  );
}

export function MediaLibraryPage() {
  const { data: assets, isLoading, isError, refetch } = useMediaAssets();
  const [tab, setTab] = useState(TABS[0] as string);
  const [editing, setEditing] = useState<MediaAsset | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPlayback, setEditPlayback] = useState<VideoPlayback>(PLAYBACK_DEFAULTS.click);
  const [deleting, setDeleting] = useState<MediaAsset | null>(null);
  const [replacing, setReplacing] = useState<MediaAsset | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadPlayback, setUploadPlayback] = useState<VideoPlayback>(PLAYBACK_DEFAULTS.click);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const updateAsset = useUpdateAsset();
  const replaceAsset = useReplaceAsset();
  const deleteAsset = useDeleteAsset();
  const uploadAsset = useUploadAsset();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!uploadFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(uploadFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [uploadFile]);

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
  const canUpload = can("cms-media", "create");

  function openEdit(asset: MediaAsset) {
    setEditing(asset);
    setEditTitle(asset.filename);
    setEditPlayback(asset.playback ?? PLAYBACK_DEFAULTS.click);
  }

  function saveEdit() {
    if (!editing || !editTitle.trim()) return;
    const video = isVideoFormat(editing.format);
    updateAsset.mutate(
      {
        id: editing.id,
        input: {
          title: editTitle.trim(),
          currentUrl: editing.imageUrl,
          ...(video ? { playback: editPlayback } : {}),
        },
      },
      {
        onSuccess: () => {
          pushToast(`${editTitle.trim()} updated`, "success");
          setEditing(null);
        },
        onError: (err) => pushToast(err instanceof Error ? err.message : "Couldn't update that asset", "error"),
      },
    );
  }

  function closeUpload() {
    setUploading(false);
    setUploadFile(null);
    setUploadTitle("");
    setUploadPlayback(PLAYBACK_DEFAULTS.click);
  }

  function submitUpload() {
    if (!uploadFile || uploadAsset.isPending) return;
    const video = isVideoFile(uploadFile);
    uploadAsset.mutate(
      {
        file: uploadFile,
        title: uploadTitle.trim() || uploadFile.name,
        ...(video ? { playback: uploadPlayback } : {}),
      },
      {
        onSuccess: () => {
          pushToast(`${uploadTitle.trim() || uploadFile.name} uploaded`, "success");
          closeUpload();
        },
        onError: (err) => pushToast(err instanceof Error ? err.message : "Couldn't upload that file", "error"),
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
      const imageUrl = await mediaService.store(file);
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

  const uploadIsVideo = isVideoFile(uploadFile);
  const editingIsVideo = Boolean(editing && isVideoFormat(editing.format));

  return (
    <div className={styles.wrap}>
      <Card className={styles.hintCard}>
        <p className={styles.hint}>
          Upload images and videos, then choose how each video plays — auto play, click to play, or hover to play.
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
        accept={ACCEPT}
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
        <div className={styles.toolbarRight}>
          {canUpload ? (
            <Button size="sm" variant="primary" onClick={() => setUploading(true)}>
              <Upload size={14} /> Upload
            </Button>
          ) : null}
          <Input
            className={styles.search}
            type="search"
            placeholder="Search by file name or where it's used"
            aria-label="Search media"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={search.trim() ? `No assets match "${search.trim()}"` : `No assets in "${tab}"`} />
      ) : (
        <div className={styles.grid}>
          {filtered.map((asset) => {
            const Icon = formatIcon(asset.format);
            const video = isVideoFormat(asset.format);
            return (
              <Card key={asset.id} className={styles.card}>
                <div className={styles.swatch} data-format={asset.format} data-kind={video ? "video" : undefined}>
                  {asset.imageUrl && video ? (
                    <video src={asset.imageUrl} muted playsInline preload="metadata" />
                  ) : asset.imageUrl ? (
                    <img src={asset.imageUrl} alt="" />
                  ) : (
                    <Icon size={22} strokeWidth={1.6} />
                  )}
                  {video && asset.playback ? (
                    <span className={styles.playBadge}>{PLAY_LABEL[asset.playback.mode]}</span>
                  ) : null}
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
        open={uploading}
        onOpenChange={(open) => { if (!open) closeUpload(); }}
        title="Upload media"
        description="Images up to 8 MB. Videos (MP4, WEBM, MOV) up to 80 MB."
        footer={
          <>
            <Button size="sm" variant="ghost" onClick={closeUpload}>Cancel</Button>
            <Button size="sm" variant="primary" isLoading={uploadAsset.isPending} disabled={!uploadFile} onClick={submitUpload}>
              Upload
            </Button>
          </>
        }
      >
        <FieldLabel>File</FieldLabel>
        <input
          className={styles.filePick}
          type="file"
          accept={ACCEPT}
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            setUploadFile(file);
            if (file && !uploadTitle.trim()) setUploadTitle(file.name.replace(/\.[^.]+$/, ""));
          }}
        />
        <FieldLabel>Name</FieldLabel>
        <Input value={uploadTitle} onChange={(event) => setUploadTitle(event.target.value)} placeholder="Shown in the library" />
        {uploadIsVideo ? <PlaybackFields value={uploadPlayback} onChange={setUploadPlayback} /> : null}
        {previewUrl && uploadIsVideo ? <VideoPreview src={previewUrl} playback={uploadPlayback} /> : null}
      </Dialog>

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
        {editingIsVideo ? <PlaybackFields value={editPlayback} onChange={setEditPlayback} /> : null}
        {editingIsVideo && editing?.imageUrl ? <VideoPreview src={editing.imageUrl} playback={editPlayback} /> : null}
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
