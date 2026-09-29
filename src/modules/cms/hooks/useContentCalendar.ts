import { useMemo } from "react";
import { useContentItems } from "@/modules/cms/hooks/useContent";
import type { ContentItem } from "@/types/contentItem";
import type { ScheduledContent } from "@/types/scheduledContent";
import type { Tone } from "@/types/common";

function statusFor(item: ContentItem, now: number): { label: string; tone: Tone } {
  const end = item.scheduleEnd ? new Date(item.scheduleEnd).getTime() : NaN;
  const start = item.scheduleStart ? new Date(item.scheduleStart).getTime() : NaN;
  if (item.stage === "Archived") return { label: "Archived", tone: "grey" };
  if (!Number.isNaN(end) && end <= now + 14 * 24 * 60 * 60 * 1000 && end >= now - 24 * 60 * 60 * 1000) {
    return { label: end < now ? "Expires" : "Expires", tone: "red" };
  }
  if (item.stage === "Scheduled" || (!Number.isNaN(start) && start > now)) return { label: "Goes live", tone: "green" };
  if (item.stage === "Published") return { label: "Published", tone: "green" };
  if (item.stage === "Approved") return { label: "Approved", tone: "blue" };
  if (item.stage === "In review") return { label: "In review", tone: "amber" };
  return { label: item.stage, tone: "grey" };
}

function overlaps(a: ContentItem, b: ContentItem): boolean {
  if (a.id === b.id || a.surface !== b.surface) return false;
  if (!a.placement || a.placement === "—" || a.placement !== b.placement) return false;
  const a0 = a.scheduleStart ? new Date(a.scheduleStart).getTime() : NaN;
  const b0 = b.scheduleStart ? new Date(b.scheduleStart).getTime() : NaN;
  if (Number.isNaN(a0) || Number.isNaN(b0)) return false;
  const a1 = a.scheduleEnd ? new Date(a.scheduleEnd).getTime() : a0 + 60 * 60 * 1000;
  const b1 = b.scheduleEnd ? new Date(b.scheduleEnd).getTime() : b0 + 60 * 60 * 1000;
  return a0 < b1 && b0 < a1;
}

function toScheduled(item: ContentItem, all: ContentItem[], now: number): ScheduledContent {
  const start = item.scheduleStart ? new Date(item.scheduleStart) : null;
  return {
    id: item.id,
    title: item.title,
    type: item.type,
    surface: item.surface,
    placement: item.placement,
    date: start
      ? start.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
      : item.updated,
    time: start ? start.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—",
    owner: item.author,
    status: statusFor(item, now),
    hasConflict: all.some((other) => overlaps(item, other)),
    body: item.body ?? "",
    stage: item.stage,
    scheduleStart: item.scheduleStart ?? null,
    scheduleEnd: item.scheduleEnd ?? null,
  };
}

export function useContentCalendar() {
  const query = useContentItems();
  const data = useMemo(() => {
    const items = query.data ?? [];
    const now = Date.now();
    return items.map((item) => toScheduled(item, items, now));
  }, [query.data]);
  return { ...query, data };
}
