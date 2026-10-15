import { createBrowserRouter, Navigate } from "react-router-dom";
import { useSessionStore } from "@/store/sessionStore";
import { lazy } from "react";
import type { ComponentType } from "react";
import { RequireAuth } from "@/app/router/RequireAuth";
import { RequireModule } from "@/app/router/RequireModule";
import { AdminLayout } from "@/layouts/AdminLayout/AdminLayout";
import { MODULE_BREADCRUMBS, type ModuleId } from "@/constants/nav";
import { homePath } from "@/constants/permissions";
import { ModulePlaceholderPage } from "@/modules/shared/pages/ModulePlaceholderPage";
import { WORKSPACE_MODULE_IDS } from "@/services/workspace/workspaceModuleIds";
import { OPS_ROUTE_IDS } from "@/modules/ops/routeIds";
import { EmptyState } from "@/components/ui/EmptyState";

const LoginPage = lazy(() => import("@/modules/auth/pages/LoginPage").then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() =>
  import("@/modules/dashboard/pages/DashboardPage").then((m) => ({ default: m.DashboardPage }))
);
const OrdersWorkspacePage = lazy(() =>
  import("@/modules/orders/pages/OrdersWorkspacePage").then((m) => ({ default: m.OrdersWorkspacePage }))
);
const WorkspaceModulePage = lazy(() =>
  import("@/modules/shared/pages/WorkspaceModulePage").then((m) => ({ default: m.WorkspaceModulePage }))
);
const CategoryTreePage = lazy(() =>
  import("@/modules/categories/pages/CategoryTreePage").then((m) => ({ default: m.CategoryTreePage }))
);
const RolesPage = lazy(() => import("@/modules/roles/pages/RolesPage").then((m) => ({ default: m.RolesPage })));
const RiderApprovalsPage = lazy(() =>
  import("@/modules/approvals/pages/RiderApprovalsPage").then((m) => ({ default: m.RiderApprovalsPage }))
);
const PickerApprovalsPage = lazy(() =>
  import("@/modules/approvals/pages/PickerApprovalsPage").then((m) => ({ default: m.PickerApprovalsPage }))
);
const RidersLivePage = lazy(() =>
  import("@/modules/riders/pages/RidersLivePage").then((m) => ({ default: m.RidersLivePage }))
);
const LiveDeliveriesPage = lazy(() =>
  import("@/modules/riders/pages/LiveDeliveriesPage").then((m) => ({ default: m.LiveDeliveriesPage }))
);
const EarningRulesPage = lazy(() =>
  import("@/modules/earningRules/pages/EarningRulesPage").then((m) => ({ default: m.EarningRulesPage }))
);
const RiderSupportPage = lazy(() =>
  import("@/modules/support/pages/RiderSupportPage").then((m) => ({ default: m.RiderSupportPage }))
);
const PickerSupportPage = lazy(() =>
  import("@/modules/support/pages/PickerSupportPage").then((m) => ({ default: m.PickerSupportPage }))
);
// const ContentPipelinePage = lazy(() =>
//   import("@/modules/cms/pages/ContentPipelinePage").then((m) => ({ default: m.ContentPipelinePage }))
// );
// const IntegrationsPage = lazy(() =>
//   import("@/modules/integrations/pages/IntegrationsPage").then((m) => ({ default: m.IntegrationsPage }))
// );
const HomeBuilderPage = lazy(() =>
  import("@/modules/cms/pages/HomeBuilderPage").then((m) => ({ default: m.HomeBuilderPage }))
);
const NotificationsPage = lazy(() =>
  import("@/modules/notifications/pages/NotificationsPage").then((m) => ({ default: m.NotificationsPage }))
);
const NotificationCenterPage = lazy(() =>
  import("@/modules/notifications/pages/NotificationCenterPage").then((m) => ({ default: m.NotificationCenterPage }))
);
const MediaLibraryPage = lazy(() =>
  import("@/modules/cms/pages/MediaLibraryPage").then((m) => ({ default: m.MediaLibraryPage }))
);
// const ContentCalendarPage = lazy(() =>
//   import("@/modules/cms/pages/ContentCalendarPage").then((m) => ({ default: m.ContentCalendarPage }))
// );
const VendorsPage = lazy(() => import("@/modules/vendors/pages/VendorsPage").then((m) => ({ default: m.VendorsPage })));
const RiderDirectoryPage = lazy(() =>
  import("@/modules/workforce/pages/RiderDirectoryPage").then((m) => ({ default: m.RiderDirectoryPage }))
);
const PickerDetailPage = lazy(() =>
  import("@/modules/workforce/pages/PickerDetailPage").then((m) => ({ default: m.PickerDetailPage }))
);
const RiderDetailPage = lazy(() =>
  import("@/modules/workforce/pages/RiderDetailPage").then((m) => ({ default: m.RiderDetailPage }))
);
const PickerDirectoryPage = lazy(() =>
  import("@/modules/workforce/pages/PickerDirectoryPage").then((m) => ({ default: m.PickerDirectoryPage }))
);
const RiderEarningsPage = lazy(() =>
  import("@/modules/workforce/pages/RiderEarningsPage").then((m) => ({ default: m.RiderEarningsPage }))
);
const PickerEarningsPage = lazy(() =>
  import("@/modules/workforce/pages/PickerEarningsPage").then((m) => ({ default: m.PickerEarningsPage }))
);
const PayoutsPage = lazy(() =>
  import("@/modules/workforce/pages/PayoutsPage").then((m) => ({ default: m.PayoutsPage }))
);
const ShiftsPage = lazy(() => import("@/modules/workforce/pages/ShiftsPage").then((m) => ({ default: m.ShiftsPage })));
const RosterPage = lazy(() => import("@/modules/workforce/pages/RosterPage").then((m) => ({ default: m.RosterPage })));
const WarehouseHierarchyPage = lazy(() =>
  import("@/modules/warehouse/pages/WarehouseHierarchyPage").then((m) => ({ default: m.WarehouseHierarchyPage }))
);
const WarehouseInventoryPage = lazy(() =>
  import("@/modules/warehouse/pages/WarehouseInventoryPage").then((m) => ({ default: m.WarehouseInventoryPage }))
);
const ReceivingPage = lazy(() =>
  import("@/modules/warehouse/pages/ReceivingPage").then((m) => ({ default: m.ReceivingPage }))
);
// const PutawayAssignPage = lazy(() =>
//   import("@/modules/warehouse/pages/PutawayAssignPage").then((m) => ({ default: m.PutawayAssignPage }))
// );
const TransfersKanbanPage = lazy(() =>
  import("@/modules/warehouse/pages/TransfersKanbanPage").then((m) => ({ default: m.TransfersKanbanPage }))
);
const WarehouseUsersPage = lazy(() =>
  import("@/modules/warehouse/pages/WarehouseUsersPage").then((m) => ({ default: m.WarehouseUsersPage }))
);
const WarehouseCreatePage = lazy(() =>
  import("@/modules/warehouse/pages/WarehouseCreatePage").then((m) => ({ default: m.WarehouseCreatePage }))
);
const WarehouseInventoryProductsPage = lazy(() =>
  import("@/modules/warehouse/pages/WarehouseInventoryProductsPage").then((m) => ({ default: m.WarehouseInventoryProductsPage }))
);
const PickingQueuePage = lazy(() =>
  import("@/modules/darkstore/pages/PickingQueuePage").then((m) => ({ default: m.PickingQueuePage }))
);
const BagsPage = lazy(() => import("@/modules/darkstore/pages/BagsPage").then((m) => ({ default: m.BagsPage })));
const RacksPage = lazy(() => import("@/modules/darkstore/pages/RacksPage").then((m) => ({ default: m.RacksPage })));
const StoreStockAuditPage = lazy(() =>
  import("@/modules/darkstore/pages/StoreStockAuditPage").then((m) => ({ default: m.StoreStockAuditPage })),
);
const WarehouseAuditPage = lazy(() =>
  import("@/modules/warehouse/pages/WarehouseAuditPage").then((m) => ({ default: m.WarehouseAuditPage })),
);
const WarehouseTransfersPage = lazy(() =>
  import("@/modules/warehouse/pages/StockTransfersPage").then((m) => ({ default: m.WarehouseTransfersPage })),
);
const TransferApprovalsPage = lazy(() =>
  import("@/modules/warehouse/pages/StockTransfersPage").then((m) => ({ default: m.TransferApprovalsPage })),
);
const StoreInventoryPage = lazy(() =>
  import("@/modules/darkstore/pages/StoreInventoryPage").then((m) => ({ default: m.StoreInventoryPage }))
);
const StoresPage = lazy(() => import("@/modules/darkstore/pages/StoresPage").then((m) => ({ default: m.StoresPage })));
const StoreDetailPage = lazy(() =>
  import("@/modules/darkstore/pages/StoreDetailPage").then((m) => ({ default: m.StoreDetailPage }))
);
const DarkStoreNetworkPage = lazy(() =>
  import("@/modules/darkstore/pages/DarkStoreNetworkPage").then((m) => ({ default: m.DarkStoreNetworkPage }))
);
const DarkStoreUsersPage = lazy(() =>
  import("@/modules/darkstore/pages/DarkStoreUsersPage").then((m) => ({ default: m.DarkStoreUsersPage }))
);
const DarkStoreProductsPage = lazy(() =>
  import("@/modules/darkstore/pages/DarkStoreProductsPage").then((m) => ({ default: m.DarkStoreProductsPage }))
);
const DarkstoreTransferRequestsPage = lazy(() =>
  import("@/modules/darkstore/pages/DarkstoreTransferRequestsPage").then((m) => ({ default: m.DarkstoreTransferRequestsPage }))
);
const DarkstoreRequestsPage = lazy(() =>
  import("@/modules/warehouse/pages/DarkstoreRequestsPage").then((m) => ({ default: m.DarkstoreRequestsPage }))
);
const DarkstoreReceivePage = lazy(() =>
  import("@/modules/darkstore/pages/DarkstoreReceivePage").then((m) => ({ default: m.DarkstoreReceivePage }))
);
const DarkStoreOrdersPage = lazy(() =>
  import("@/modules/darkstore/pages/DarkStoreOrdersPage").then((m) => ({ default: m.DarkStoreOrdersPage }))
);
const ProductBarcodesPage = lazy(() =>
  import("@/modules/monitoring/pages/ProductBarcodesPage").then((m) => ({ default: m.ProductBarcodesPage }))
);
const CatalogPage = lazy(() => import("@/modules/catalog/pages/CatalogPage").then((m) => ({ default: m.CatalogPage })));
const PromotionsPage = lazy(() =>
  import("@/modules/catalog/pages/PromotionsPage").then((m) => ({ default: m.PromotionsPage }))
);
const MasterSheetPage = lazy(() =>
  import("@/modules/catalog/pages/MasterSheetPage").then((m) => ({ default: m.MasterSheetPage }))
);
const AccountPage = lazy(() =>
  import("@/modules/account/pages/AccountPage").then((m) => ({ default: m.AccountPage }))
);
const CustomersPage = lazy(() =>
  import("@/modules/commerce/pages/CustomersPage").then((m) => ({ default: m.CustomersPage }))
);
const CustomerDetailPage = lazy(() =>
  import("@/modules/commerce/pages/CustomerDetailPage").then((m) => ({ default: m.CustomerDetailPage }))
);
const SupportPage = lazy(() =>
  import("@/modules/commerce/pages/SupportPage").then((m) => ({ default: m.SupportPage }))
);
const PaymentsPage = lazy(() =>
  import("@/modules/commerce/pages/PaymentsPage").then((m) => ({ default: m.PaymentsPage }))
);
const ReturnsPage = lazy(() =>
  import("@/modules/commerce/pages/ReturnsPage").then((m) => ({ default: m.ReturnsPage }))
);
const ExceptionsTriagePage = lazy(() =>
  import("@/modules/monitoring/pages/ExceptionsTriagePage").then((m) => ({ default: m.ExceptionsTriagePage }))
);
const ScannerPage = lazy(() =>
  import("@/modules/monitoring/pages/ScannerPage").then((m) => ({ default: m.ScannerPage }))
);
const ScanHistoryPage = lazy(() =>
  import("@/modules/monitoring/pages/ScanHistoryPage").then((m) => ({ default: m.ScanHistoryPage }))
);
const AuditLogPage = lazy(() =>
  import("@/modules/monitoring/pages/AuditLogPage").then((m) => ({ default: m.AuditLogPage }))
);
const UsersDirectoryPage = lazy(() =>
  import("@/modules/system/pages/UsersDirectoryPage").then((m) => ({ default: m.UsersDirectoryPage }))
);
// const SettingsPage = lazy(() =>
//   import("@/modules/system/pages/SettingsPage").then((m) => ({ default: m.SettingsPage }))
// );
const ReportsCatalogPage = lazy(() =>
  import("@/modules/system/pages/ReportsCatalogPage").then((m) => ({ default: m.ReportsCatalogPage }))
);
const ZonesPage = lazy(() =>
  import("@/modules/masterdata/pages/ZonesPage").then((m) => ({ default: m.ZonesPage }))
);
const OpsModulePage = lazy(() =>
  import("@/modules/ops/pages/OpsModulePage").then((m) => ({ default: m.OpsModulePage }))
);
const BulkOrdersPage = lazy(() =>
  import("@/modules/bulkOrders/pages/BulkOrdersPage").then((m) => ({ default: m.BulkOrdersPage }))
);
const OverallReportPage = lazy(() =>
  import("@/modules/analytics/pages/OverallReportPage").then((m) => ({ default: m.OverallReportPage }))
);
const SalesReportPage = lazy(() =>
  import("@/modules/analytics/pages/SalesReportPage").then((m) => ({ default: m.SalesReportPage }))
);
const OperationsReportPage = lazy(() =>
  import("@/modules/analytics/pages/OperationsReportPage").then((m) => ({ default: m.OperationsReportPage }))
);
const EmployeeReportPage = lazy(() =>
  import("@/modules/analytics/pages/EmployeeReportPage").then((m) => ({ default: m.EmployeeReportPage }))
);
const CustomerReportPage = lazy(() =>
  import("@/modules/analytics/pages/CustomerReportPage").then((m) => ({ default: m.CustomerReportPage }))
);
const StallManagersPage = lazy(() =>
  import("@/modules/stallManager/pages/StallManagersPage").then((m) => ({ default: m.StallManagersPage }))
);
const StallAreasPage = lazy(() =>
  import("@/modules/stallNetwork/pages/StallAreasPage").then((m) => ({ default: m.StallAreasPage }))
);
const StallsPage = lazy(() =>
  import("@/modules/stallNetwork/pages/StallsPage").then((m) => ({ default: m.StallsPage }))
);
const StallEmployeesPage = lazy(() =>
  import("@/modules/stallNetwork/pages/StallEmployeesPage").then((m) => ({ default: m.StallEmployeesPage }))
);
const StallConversionsPage = lazy(() =>
  import("@/modules/stallNetwork/pages/StallConversionsPage").then((m) => ({ default: m.StallConversionsPage }))
);
const StallAdsPage = lazy(() =>
  import("@/modules/stallNetwork/pages/StallAdsPage").then((m) => ({ default: m.StallAdsPage }))
);
const StallSamplesPage = lazy(() =>
  import("@/modules/stallNetwork/pages/StallSamplesPage").then((m) => ({ default: m.StallSamplesPage }))
);
const StallIncentiveRulesPage = lazy(() =>
  import("@/modules/stallNetwork/pages/StallIncentiveRulesPage").then((m) => ({ default: m.StallIncentiveRulesPage }))
);
const StallEarningsPage = lazy(() =>
  import("@/modules/stallNetwork/pages/StallEarningsPage").then((m) => ({ default: m.StallEarningsPage }))
);
const StallRecordsPage = lazy(() =>
  import("@/modules/stallManager/pages/StallRecordsPage").then((m) => ({ default: m.StallRecordsPage }))
);
const StallHomePage = lazy(() =>
  import("@/modules/stallManager/pages/StallHomePage").then((m) => ({ default: m.StallHomePage }))
);
const MyRecordsPage = lazy(() =>
  import("@/modules/stallManager/pages/MyRecordsPage").then((m) => ({ default: m.MyRecordsPage }))
);

const BoardPage = lazy(() => import("@/modules/bulkDelivery/pages/BoardPage").then((m) => ({ default: m.BoardPage })));
const FleetPage = lazy(() => import("@/modules/bulkDelivery/pages/FleetPage").then((m) => ({ default: m.FleetPage })));
const QueuePage = lazy(() => import("@/modules/bulkDelivery/pages/QueuePage").then((m) => ({ default: m.QueuePage })));
const BatchesPage = lazy(() => import("@/modules/bulkDelivery/pages/BatchesPage").then((m) => ({ default: m.BatchesPage })));
const LoadPlanPage = lazy(() => import("@/modules/bulkDelivery/pages/LoadPlanPage").then((m) => ({ default: m.LoadPlanPage })));
const StopsPage = lazy(() => import("@/modules/bulkDelivery/pages/StopsPage").then((m) => ({ default: m.StopsPage })));
const RoutesPage = lazy(() => import("@/modules/bulkDelivery/pages/RoutesPage").then((m) => ({ default: m.RoutesPage })));
const TrackingPage = lazy(() => import("@/modules/bulkDelivery/pages/TrackingPage").then((m) => ({ default: m.TrackingPage })));
const OperatorsPage = lazy(() => import("@/modules/bulkDelivery/pages/OperatorsPage").then((m) => ({ default: m.OperatorsPage })));
const ExceptionsPage = lazy(() => import("@/modules/bulkDelivery/pages/ExceptionsPage").then((m) => ({ default: m.ExceptionsPage })));

function HomeRedirect() {
  const permissions = useSessionStore((s) => s.permissions);
  const scope = useSessionStore((s) => s.scope);
  return <Navigate to={homePath(permissions, scope)} replace />;
}

/** Container-stall screens rebuilt on real models; they replace the ops-engine prototype. */
const STALL_NETWORK_PAGES: Partial<Record<ModuleId, ComponentType>> = {
  "stall-areas": StallAreasPage,
  stalls: StallsPage,
  "stall-staff": StallEmployeesPage,
  "stall-conv": StallConversionsPage,
  "stall-ads": StallAdsPage,
  "stall-samples": StallSamplesPage,
  "stall-incentives": StallIncentiveRulesPage,
  "stall-earnings": StallEarningsPage,
};

/** Bulk-delivery screens rebuilt on real models; they replace the ops-engine prototype. */
const BULK_DELIVERY_PAGES: Partial<Record<ModuleId, ComponentType>> = {
  "bd-overview": BoardPage,
  vehicles: FleetPage,
  "bd-queue": QueuePage,
  "bd-batches": BatchesPage,
  "bulk-dispatch": LoadPlanPage,
  "bd-stops": StopsPage,
  "bd-route": RoutesPage,
  "bd-track": TrackingPage,
  "bd-ops": OperatorsPage,
  "bd-exceptions": ExceptionsPage,
};

/** Routes with a real page built so far — every other ModuleId falls back to the placeholder. */
const BUILT_PAGES: Partial<Record<ModuleId, ComponentType>> = {
  dashboard: DashboardPage,
  categories: CategoryTreePage,
  roles: RolesPage,
  "rider-approvals": RiderApprovalsPage,
  "picker-approvals": PickerApprovalsPage,
  riders: RidersLivePage,
  deliveries: LiveDeliveriesPage,
  "earn-rules": EarningRulesPage,
  "rider-support": RiderSupportPage,
  "picker-support": PickerSupportPage,
  // cms: ContentPipelinePage,
  // integrations: IntegrationsPage,
  "cms-home": HomeBuilderPage,
  notifications: NotificationsPage,
  "cms-media": MediaLibraryPage,
  // "cms-cal": ContentCalendarPage,
  vendors: VendorsPage,
  "rider-dir": RiderDirectoryPage,
  "picker-dir": PickerDirectoryPage,
  "rider-earn": RiderEarningsPage,
  "picker-earn": PickerEarningsPage,
  payouts: PayoutsPage,
  shifts: ShiftsPage,
  roster: RosterPage,
  wh: WarehouseHierarchyPage,
  "wh-inv": WarehouseInventoryPage,
  inbound: ReceivingPage,
  // putaway: PutawayAssignPage,
  transfers: TransfersKanbanPage,
  "wh-approvals": DarkstoreRequestsPage,
  "wh-users": WarehouseUsersPage,
  "wh-create": WarehouseCreatePage,
  "wh-products": WarehouseInventoryProductsPage,
  "wh-transfer": WarehouseTransfersPage,
  "wh-transfer-approve": TransferApprovalsPage,
  "wh-audit": WarehouseAuditPage,
  picking: PickingQueuePage,
  bags: BagsPage,
  racks: RacksPage,
  "ds-audit": StoreStockAuditPage,
  "store-inv": StoreInventoryPage,
  stores: StoresPage,
  "ds-overview": DarkStoreNetworkPage,
  "ds-orders": DarkStoreOrdersPage,
  "ds-users": DarkStoreUsersPage,
  "ds-products": DarkStoreProductsPage,
  "ds-request": DarkstoreTransferRequestsPage,
  "ds-receive": DarkstoreReceivePage,
  catalog: CatalogPage,
  barcodes: ProductBarcodesPage,
  promotions: PromotionsPage,
  mastersheet: MasterSheetPage,
  account: AccountPage,
  customers: CustomersPage,
  support: SupportPage,
  payments: PaymentsPage,
  returns: ReturnsPage,
  exceptions: ExceptionsTriagePage,
  scanner: ScannerPage,
  "scan-history": ScanHistoryPage,
  audit: AuditLogPage,
  users: UsersDirectoryPage,
  // settings: SettingsPage,
  reports: ReportsCatalogPage,
  "rpt-overall": OverallReportPage,
  "rpt-sales": SalesReportPage,
  "rpt-ops": OperationsReportPage,
  "rpt-people": EmployeeReportPage,
  "rpt-customer": CustomerReportPage,
  "stall-managers": StallManagersPage,
  "stall-records": StallRecordsPage,
  "stall-home": StallHomePage,
  "stall-my-records": MyRecordsPage,
  zones: ZonesPage,
  ...Object.fromEntries(WORKSPACE_MODULE_IDS.map((id) => [id, WorkspaceModulePage])),
  ...Object.fromEntries(OPS_ROUTE_IDS.map((id) => [id, OpsModulePage])),
  ...STALL_NETWORK_PAGES,
  ...BULK_DELIVERY_PAGES,
  "bulk-orders": BulkOrdersPage,
};

/** Commented out of the dashboard UI and routing. */
const COMMENTED_OUT_MODULES = new Set<ModuleId>([
  "cms",
  "cms-cal",
  "putaway",
  "settings",
  "integrations",
  "bulk-track",
]);

/** "orders"/"order-detail" get explicit nested routes below (list + direct-URL detail, request §9). */
const ALL_MODULE_IDS = (Object.keys(MODULE_BREADCRUMBS) as ModuleId[]).filter(
  (id) => id !== "orders" && id !== "order-detail" && !COMMENTED_OUT_MODULES.has(id)
);

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/otp", element: <Navigate to="/login" replace /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <HomeRedirect /> },
          {
            path: "orders",
            element: (
              <RequireModule moduleId="orders">
                <OrdersWorkspacePage />
              </RequireModule>
            ),
          },
          {
            path: "orders/:orderId",
            element: (
              <RequireModule moduleId="orders">
                <OrdersWorkspacePage />
              </RequireModule>
            ),
          },
          {
            path: "notification-center",
            element: <NotificationCenterPage />,
          },
          ...OPS_ROUTE_IDS.filter((id) => !STALL_NETWORK_PAGES[id] && !BULK_DELIVERY_PAGES[id]).map((id) => ({
            path: `${id}/:recordId`,
            element: (
              <RequireModule moduleId={id}>
                <OpsModulePage />
              </RequireModule>
            ),
          })),
          {
            path: "customers/:customerId",
            element: (
              <RequireModule moduleId="customers">
                <CustomerDetailPage />
              </RequireModule>
            ),
          },
          {
            path: "picker-dir/:pickerId",
            element: (
              <RequireModule moduleId="picker-dir">
                <PickerDetailPage />
              </RequireModule>
            ),
          },
          {
            path: "rider-dir/:riderId",
            element: (
              <RequireModule moduleId="rider-dir">
                <RiderDetailPage />
              </RequireModule>
            ),
          },
          {
            path: "stores/:storeId",
            element: (
              <RequireModule moduleId="stores">
                <StoreDetailPage />
              </RequireModule>
            ),
          },
          {
            path: "bulk-orders/:bulkOrderId",
            element: (
              <RequireModule moduleId="bulk-orders">
                <BulkOrdersPage />
              </RequireModule>
            ),
          },
          ...ALL_MODULE_IDS.map((id) => {
            const Page = BUILT_PAGES[id] ?? ModulePlaceholderPage;
            return {
              path: id,
              element: (
                <RequireModule moduleId={id}>
                  <Page />
                </RequireModule>
              ),
            };
          }),
        ],
      },
    ],
  },
  {
    path: "*",
    element: <EmptyState title="Page not found" description="Check the URL or use the sidebar to navigate." />,
  },
]);
