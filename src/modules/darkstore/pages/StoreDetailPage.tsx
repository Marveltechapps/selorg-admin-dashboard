import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useStoreRecords, useStores } from "@/modules/darkstore/hooks/useStores";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import type { StoreTeamMember } from "@/types/darkstore";
import styles from "./StoreDetailPage.module.css";

const SHIFT_LABEL: Record<string, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
  full_day: "Full Day",
};

const ROLE_TONE: Record<StoreTeamMember["role"], "blue" | "amber" | "grey"> = {
  manager: "blue",
  picker: "amber",
  rider: "grey",
};

const ROLE_LABEL: Record<StoreTeamMember["role"], string> = {
  manager: "Manager",
  picker: "Picker",
  rider: "Rider",
};

const SOURCE_LABEL: Record<StoreTeamMember["source"], string> = {
  login: "Dashboard login",
  store_staff: "Store user",
  picker_app: "Picker app",
  handheld: "Handheld",
};

export function StoreDetailPage() {
  const { storeId } = useParams();
  const navigate = useNavigate();
  const { data: stores = [], isLoading, isError, refetch } = useStores();
  const { data: records = [] } = useStoreRecords();

  const store = stores.find((s) => s.id === storeId);
  const record = records.find((r) => r._id === storeId) ?? null;
  const team = store?.team ?? [];
  const coords = record?.location?.coordinates;

  return (
    <div className={styles.wrap}>
      <Button size="sm" variant="ghost" onClick={() => navigate("/stores")}>
        <ArrowLeft size={14} /> Back to store directory
      </Button>

      {isLoading && !store ? (
        <CardSkeleton />
      ) : isError && !store ? (
        <ErrorState message="Couldn't load this store." onRetry={() => refetch()} />
      ) : !store ? (
        <EmptyState title="Store not found" description="This store is no longer in the directory." />
      ) : (
        <Card className={styles.detailStrip}>
          <div className={styles.detailHeader}>
            <div>
              <div className={styles.detailTitle}>{store.store}</div>
              <div className={styles.detailMeta}>{[store.code, store.city].filter(Boolean).join(" · ")}</div>
            </div>
            <div className={styles.detailHeaderRight}>
              <span className={styles.totalStaffBadge}>{store.staff} staff</span>
              <Badge label={store.status.label} tone={store.status.tone} />
            </div>
          </div>

          <div className={styles.detailFields}>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Manager</span>
              <span className={styles.fieldValue}>{store.manager}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Hours</span>
              <span className={styles.fieldValue}>{store.hours}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Active orders</span>
              <span className={styles.fieldValue}>{store.activeOrders}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Picking</span>
              <span className={styles.fieldValue}>{store.picking}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Packing</span>
              <span className={styles.fieldValue}>{store.packing}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>On the way</span>
              <span className={styles.fieldValue}>{store.delivering}</span>
            </div>
            {record ? (
              <>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Service radius</span>
                  <span className={styles.fieldValue}>{record.serviceRadius} km</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Location</span>
                  <span className={styles.fieldValue}>
                    {coords && coords.length >= 2
                      ? `${coords[1].toFixed(4)}, ${coords[0].toFixed(4)}`
                      : "—"}
                  </span>
                </div>
              </>
            ) : null}
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Pickers online</span>
              <span className={styles.fieldValue}>
                {store.pickersOnline} / {store.pickers}
              </span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Riders online</span>
              <span className={styles.fieldValue}>
                {store.ridersOnline} / {store.deliveryBoys}
              </span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>SKUs</span>
              <span className={styles.fieldValue}>{store.skuCount}</span>
            </div>
            <div className={styles.field}>
              <span className={styles.fieldLabel}>Inventory health</span>
              <span className={styles.fieldValue}>
                <Badge label={store.inventory.label} tone={store.inventory.tone} />
              </span>
            </div>
          </div>

          {team.length > 0 ? (
            <div className={styles.staffSection}>
              <div className={styles.staffSectionTitle}>Team ({team.length})</div>
              <div className={styles.staffList}>
                {team.map((member) => (
                  <div key={`${member.source}-${member.id}`} className={styles.staffRow}>
                    <div className={styles.staffInfo}>
                      <span className={styles.staffMemberName}>{member.name}</span>
                      {member.contact ? <span className={styles.staffMemberMeta}>{member.contact}</span> : null}
                      <span className={styles.staffMemberMeta}>{SOURCE_LABEL[member.source]}</span>
                    </div>
                    <div className={styles.staffBadges}>
                      <Badge label={ROLE_LABEL[member.role]} tone={ROLE_TONE[member.role]} />
                      {member.shift ? (
                        <span className={styles.shiftTag}>{SHIFT_LABEL[member.shift] ?? member.shift}</span>
                      ) : null}
                      {member.onBreak ? (
                        <Badge label="On break" tone="amber" />
                      ) : member.online ? (
                        <Badge label="Online" tone="green" />
                      ) : member.role !== "manager" && member.source !== "store_staff" ? (
                        <Badge label="Offline" tone="grey" />
                      ) : null}
                      {!member.active ? <Badge label="Inactive" tone="grey" /> : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className={styles.noStaff}>No manager, pickers or riders are assigned to this store yet.</p>
          )}
        </Card>
      )}
    </div>
  );
}
