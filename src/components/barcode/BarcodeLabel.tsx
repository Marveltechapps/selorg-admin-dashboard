import { barcodeSvg } from "@/lib/barcodeImage";
import styles from "./BarcodeLabel.module.css";

interface Props {
  value: string;
  /** Smaller preview for dense cards. Full size stays the default for detail and print views. */
  compact?: boolean;
}

/** Renders the stored barcode with JsBarcode at its native pixel size. */
export function BarcodeLabel({ value, compact = false }: Props) {
  const text = value.trim();
  const svg = barcodeSvg(text);
  if (!svg) return null;

  return (
    <figure className={compact ? styles.compact : styles.wrap}>
      <div
        className={styles.svg}
        role="img"
        aria-label={`Barcode ${text}`}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </figure>
  );
}
