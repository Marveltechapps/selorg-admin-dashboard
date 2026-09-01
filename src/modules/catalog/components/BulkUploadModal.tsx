import { useRef, useState } from "react";
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import type { BulkUploadResult } from "@/services/catalog/catalogService";
import styles from "./BulkUploadModal.module.css";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (file: File) => void;
  isLoading: boolean;
  result?: BulkUploadResult;
}

export function BulkUploadModal({ open, onOpenChange, onUpload, isLoading, result }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0]!;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["xlsx", "xls", "csv"].includes(ext ?? "")) {
      alert("Only .xlsx, .xls, and .csv files are supported");
      return;
    }
    setSelectedFile(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }

  function handleSubmit() {
    if (selectedFile) onUpload(selectedFile);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!isLoading) {
          setSelectedFile(null);
          onOpenChange(o);
        }
      }}
      title="Bulk upload products"
      description="Upload an Excel (.xlsx / .xls) or CSV file. Maximum 2,000 rows per upload."
      footer={
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <Button size="sm" variant="secondary" onClick={() => onOpenChange(false)} disabled={isLoading}>
            {result ? "Close" : "Cancel"}
          </Button>
          {!result && (
            <Button size="sm" variant="primary" disabled={!selectedFile || isLoading} isLoading={isLoading} onClick={handleSubmit}>
              Upload
            </Button>
          )}
        </div>
      }
    >
      {result ? (
        <div className={styles.result}>
          <div className={styles.resultRow}>
            <CheckCircle size={16} color="var(--green-tx)" />
            <span>{result.created} products created</span>
          </div>
          <div className={styles.resultRow}>
            <CheckCircle size={16} color="var(--green-tx)" />
            <span>{result.updated} products updated</span>
          </div>
          {result.errors.length > 0 && (
            <div className={styles.errors}>
              <div className={styles.errorsTitle}>
                <AlertCircle size={14} />
                {result.errors.length} row{result.errors.length > 1 ? "s" : ""} had errors
              </div>
              <div className={styles.errorsList}>
                {result.errors.slice(0, 10).map((e, i) => (
                  <div key={i} className={styles.errorRow}>
                    Row {e.row} (SKU: {e.sku || "—"}): {e.error}
                  </div>
                ))}
                {result.errors.length > 10 && (
                  <div className={styles.errorRow}>…and {result.errors.length - 10} more errors</div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div
            className={styles.dropZone}
            data-over={dragOver}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            {selectedFile ? (
              <>
                <FileSpreadsheet size={32} />
                <div className={styles.fileName}>{selectedFile.name}</div>
                <div className={styles.fileSize}>({(selectedFile.size / 1024).toFixed(1)} KB)</div>
              </>
            ) : (
              <>
                <Upload size={32} />
                <div className={styles.dropText}>Drop file here or click to browse</div>
                <div className={styles.dropHint}>.xlsx, .xls, .csv — max 10 MB</div>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              style={{ display: "none" }}
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>
          <div className={styles.columns}>
            <div className={styles.columnsTitle}>Expected columns (case-insensitive)</div>
            <code className={styles.columnList}>sku, name, brand, price, mrp, baseCost, stock, uom, hsnCode, taxPercent, gstRate, status, categoryId, subcategoryId</code>
          </div>
        </>
      )}
    </Dialog>
  );
}
