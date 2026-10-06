import { StockAuditPage, type StockAuditPageConfig } from "@/modules/shared/pages/StockAuditPage";
import { STORE_AUDIT_TARGET } from "@/modules/shared/hooks/useStockAudits";
import { useStoreRecords } from "@/modules/darkstore/hooks/useStores";

const CONFIG: StockAuditPageConfig = {
  moduleId: "ds-audit",
  target: STORE_AUDIT_TARGET,
  locationNoun: "dark store",
  title: "Store Stock Audit",
};

export function StoreStockAuditPage() {
  const { data: stores = [] } = useStoreRecords();
  return <StockAuditPage config={CONFIG} locations={stores} />;
}
