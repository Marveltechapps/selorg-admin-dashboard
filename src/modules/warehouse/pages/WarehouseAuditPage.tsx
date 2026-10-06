import { StockAuditPage, type StockAuditPageConfig } from "@/modules/shared/pages/StockAuditPage";
import { WAREHOUSE_AUDIT_TARGET } from "@/modules/shared/hooks/useStockAudits";
import { useWarehouseOptions } from "@/modules/warehouse/hooks/useWarehouseOptions";

const CONFIG: StockAuditPageConfig = {
  moduleId: "wh-audit",
  target: WAREHOUSE_AUDIT_TARGET,
  locationNoun: "warehouse",
  title: "Warehouse Stock Audit",
};

export function WarehouseAuditPage() {
  const { data: warehouses = [] } = useWarehouseOptions();
  return <StockAuditPage config={CONFIG} locations={warehouses} />;
}
