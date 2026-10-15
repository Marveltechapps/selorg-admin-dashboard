import type { OpsRouteState } from "@/modules/ops/types";
import type { WorkspaceRow } from "@/types/common";

export interface ApplyActionInput {
  route: string;
  ids: string[];
  action: string;
  values: Record<string, string>;
  by: string;
}

export interface SaveRecordInput {
  route: string;
  tab: string;
  /** Record being edited; omitted when creating. */
  id?: string;
  row: WorkspaceRow;
  by: string;
  note?: string;
}

export interface OpsService {
  getRoute(route: string): Promise<OpsRouteState>;
  getKpis(route: string): Promise<{ value: string; label: string; color?: string }[]>;
  calculateRoute(stops: Array<{ lat: number; lng: number; id?: string }>): Promise<{
    distanceKm: number;
    durationMin: number;
    sequence: string[];
    provider: string;
  }>;
  applyAction(input: ApplyActionInput): Promise<OpsRouteState>;
  saveRecord(input: SaveRecordInput): Promise<OpsRouteState>;
  deleteRecord(route: string, id: string): Promise<OpsRouteState>;
  advanceStage(route: string, id: string, by: string): Promise<OpsRouteState>;
}
