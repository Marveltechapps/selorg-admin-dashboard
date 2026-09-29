import { barcodeSvg } from "@/lib/barcodeImage";
import styles from "./BarcodeLabel.module.css";

interface Props {
  value: string;
}

/** Renders the stored barcode with JsBarcode at its native pixel size. */
export function BarcodeLabel({ value }: Props) {
  const text = value.trim();
  const svg = barcodeSvg(text);
  if (!svg) return null;

  return (
    <figure className={styles.wrap}>
      <div
        className={styles.svg}
        role="img"
        aria-label={`Barcode ${text}`}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </figure>
  );
}
