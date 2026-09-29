import type { Badge } from "@/types/common";

export interface ScheduledContent {
  id: string;
  title: string;
  type: string;
  surface: string;
  placement: string;
  date: string;
  time: string;
  owner: string;
  status: Badge;
  /** True when another item uses the same surface and placement in an overlapping window. */
  hasConflict: boolean;
  body: string;
  stage: string;
  scheduleStart: string | null;
  scheduleEnd: string | null;
}
