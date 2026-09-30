import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { useHomeCollections } from "@/modules/cms/hooks/useHomeSections";
import { homeSectionService } from "@/services/cms";
import type { HomeBuilderInput, HomeSection } from "@/types/homeSection";
import styles from "./HomeBuilderPage.module.css";

const IMAGE_COMPONENTS = new Set(["Hero banner", "Strip banner", "Scroll banner", "Promotional card", "Content block", "Image"]);
const TEXT_COMPONENTS = new Set(["Announcement", "Text"]);

const LAYOUTS: { id: "hero" | "strip" | "scroll" | "grid"; label: string; hint: string }[] = [
  { id: "hero", label: "Hero carousel", hint: "Full-width slides" },
  { id: "strip", label: "Strip", hint: "One wide band" },
  { id: "scroll", label: "Scroll row", hint: "Swipe through banners" },
  { id: "grid", label: "Side by side", hint: "Two or more cards" },
];

function defaultLayout(component: string): "hero" | "strip" | "scroll" | "grid" {
  if (component === "Hero banner") return "hero";
  if (component === "Scroll banner") return "scroll";
  if (component === "Promotional card") return "grid";
  return "strip";
}

export function HomeBuilderComposer({
  open,
  component,
  section,
  onOpenChange,
  onSubmit,
  pending,
}: {
  open: boolean;
  component: string;
  section?: HomeSection;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: HomeBuilderInput) => void;
  pending: boolean;
}) {
  const needsImage = IMAGE_COMPONENTS.has(component);
  const needsText = TEXT_COMPONENTS.has(component);
  const needsCollection = component === "Collection";
  const { data: collections } = useHomeCollections();
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [layout, setLayout] = useState<"hero" | "strip" | "scroll" | "grid">("strip");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(section?.section || "");
    setText(section?.text || "");
    setLink(section?.link || "");
    setCollectionId("");
    setFiles([]);
    const existing = (section?.slides ?? []).map((slide) => slide.imageUrl).filter((url): url is string => Boolean(url));
    setPreviews(existing.length ? existing : section?.imageUrl ? [section.imageUrl] : []);
    setLayout(section?.layout && section.layout !== "" ? section.layout : defaultLayout(component));
    setError("");
  }, [open, section, component]);

  async function submit() {
    setError("");
    const allowsMany = component === "Scroll banner" || layout === "scroll" || layout === "hero";
    if (needsImage && files.length === 0 && !section?.imageUrl && !(section?.slides?.length)) {
      setError(allowsMany ? "Upload one or more banner images." : "Upload a banner image.");
      return;
    }
    if (needsText && !text.trim() && !title.trim()) {
      setError("Add the line that should show on the home page.");
      return;
    }
    if (needsCollection && !collectionId) {
      setError("Pick a collection.");
      return;
    }
    setSaving(true);
    try {
      const imageUrls = files.length ? await Promise.all(files.map((file) => homeSectionService.uploadImage(file))) : undefined;
      onSubmit({
        component,
        title: title.trim() || undefined,
        text: text.trim() || undefined,
        link: link.trim() || undefined,
        imageUrl: imageUrls?.[0],
        imageUrls,
        layout: needsImage ? layout : undefined,
        collectionId: collectionId || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't upload that image.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={section ? `Update ${component}` : `Add ${component}`}
      description="This goes live on the customer app home and the web home together."
      footer={
        <>
          <button type="button" className={styles.detailActionBtn} onClick={() => onOpenChange(false)} disabled={pending || saving}>
            Cancel
          </button>
          <button type="button" className={styles.detailActionBtn} data-primary="true" onClick={() => void submit()} disabled={pending || saving}>
            {pending || saving ? "Publishing…" : "Publish to both homes"}
          </button>
        </>
      }
    >
      <div className={styles.form}>
        <label className={styles.formField}>
          <span>Title</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={component} />
        </label>

        {needsText ? (
          <label className={styles.formField}>
            <span>Text on the home page</span>
            <textarea value={text} onChange={(event) => setText(event.target.value)} rows={3} placeholder="Free delivery on orders above ₹499" />
          </label>
        ) : null}

        {needsImage ? (
          <>
            <div className={styles.formField}>
              <span>Layout</span>
              <div className={styles.layoutChoices}>
                {LAYOUTS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={styles.layoutChoice}
                    data-active={layout === option.id}
                    onClick={() => setLayout(option.id)}
                  >
                    <strong>{option.label}</strong>
                    <span>{option.hint}</span>
                  </button>
                ))}
              </div>
            </div>
            <label className={styles.formField}>
              <span>
                {component === "Scroll banner" || layout === "scroll" || layout === "hero"
                  ? "Banner images — select more than one"
                  : "Banner image"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple={component === "Scroll banner" || layout === "scroll" || layout === "hero"}
                onChange={(event) => {
                  const next = Array.from(event.target.files ?? []);
                  setFiles(next);
                  setPreviews(next.length ? next.map((file) => URL.createObjectURL(file)) : previews);
                }}
              />
              {previews.length ? (
                <div className={styles.formPreviews}>
                  {previews.map((src) => (
                    <img key={src} src={src} alt="" className={styles.formPreview} />
                  ))}
                </div>
              ) : null}
            </label>
          </>
        ) : null}

        {component === "Category carousel" ? (
          <p className={styles.formNote}>Publishes the live category rail. Every active category shows on the customer app and the web home.</p>
        ) : null}

        {component === "Product carousel" ? (
          <p className={styles.formNote}>Publishes a product row from the catalog. The preview lists every product bound to this section.</p>
        ) : null}

        {needsCollection ? (
          <label className={styles.formField}>
            <span>Collection</span>
            <select value={collectionId} onChange={(event) => setCollectionId(event.target.value)}>
              <option value="">Select a collection</option>
              {(collections ?? []).map((collection) => (
                <option key={collection.id} value={collection.id}>
                  {collection.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {needsImage || needsText ? (
          <label className={styles.formField}>
            <span>Link when tapped</span>
            <input value={link} onChange={(event) => setLink(event.target.value)} placeholder="/category/fruits or https://…" />
          </label>
        ) : null}

        {error ? <p className={styles.formError}>{error}</p> : null}
      </div>
    </Dialog>
  );
}
