import { useEffect, useMemo, useState } from "react";
import { useContentCalendar } from "@/modules/cms/hooks/useContentCalendar";
import { useUpdateContent } from "@/modules/cms/hooks/useContent";
import type { ContentStage } from "@/types/contentItem";
import type { ScheduledContent } from "@/types/scheduledContent";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { FlowStrip } from "@/components/workspace/FlowStrip";
import { ViewToggle, type ViewMode } from "@/components/workspace/ViewToggle";
import { RecordsListTable } from "@/components/workspace/RecordsListTable";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { WorkspaceRow } from "@/types/common";
import styles from "./ContentCalendarPage.module.css";

const TABS = ["Next 14 days", "Going live", "Expiring", "Conflicts"];

const FLOW = [
  { label: "Approved", actor: "Catalog Mgr" },
  { label: "Scheduled", actor: "Content author" },
  { label: "Goes live", actor: "System" },
  { label: "Expires", actor: "System" },
  { label: "Archived", actor: "System" },
];
const FLOW_AT = 2;

const LADDER = ["Draft", "In review", "Approved", "Scheduled", "Published", "Archived"];
/** Mirrors the design's own generic "editor" detail pattern: try to match the item's own status
 * label against a ladder step name, and fall back to the module's flowAt (2 = "Approved") when
 * the status uses calendar-specific language ("Goes live", "Expires…") that doesn't map 1:1. */
function ladderIndexFor(statusLabel: string): number {
  const idx = LADDER.findIndex((step) => new RegExp(step.split(" ")[0]!, "i").test(statusLabel));
  return idx === -1 ? FLOW_AT : idx;
}

const CAL_ACTIONS = ["Schedule publish", "Reschedule", "Resolve slot clash", "Unpublish"];

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function inNextTwoWeeks(item: ScheduledContent): boolean {
  if (!item.scheduleStart) return true;
  const now = Date.now();
  const horizon = now + 14 * 24 * 60 * 60 * 1000;
  const start = new Date(item.scheduleStart).getTime();
  const end = item.scheduleEnd ? new Date(item.scheduleEnd).getTime() : start;
  return start <= horizon && end >= now - 24 * 60 * 60 * 1000;
}

function tabsFor(item: ScheduledContent): string[] {
  const tabs: string[] = [];
  if (inNextTwoWeeks(item)) tabs.push("Next 14 days");
  if (item.status.label === "Goes live") tabs.push("Going live");
  if (item.status.label.startsWith("Expires")) tabs.push("Expiring");
  if (item.hasConflict) tabs.push("Conflicts");
  return tabs.length ? tabs : ["Next 14 days"];
}

export function ContentCalendarPage() {
  const [tab, setTab] = useState(TABS[0] as string);
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [view, setView] = useState<ViewMode>("workspace");
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);
  const canEdit = can("cms-cal", "edit");
  const updateContent = useUpdateContent();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");

  const { data: apiContent, isLoading, isError, refetch } = useContentCalendar();
  const allContent = apiContent ?? [];

  const filtered = useMemo(
    () => allContent.filter((c) => tabsFor(c).includes(tab)),
    [tab, allContent]
  );

  const byDate = useMemo(() => {
    const groups = new Map<string, typeof filtered>();
    for (const item of filtered) {
      const list = groups.get(item.date) ?? [];
      list.push(item);
      groups.set(item.date, list);
    }
    return groups;
  }, [filtered]);

  const goingLive = allContent.filter((c) => c.status.label === "Goes live").length;
  const expiring = allContent.filter((c) => c.status.label.startsWith("Expires")).length;
  const conflicts = allContent.filter((c) => c.hasConflict).length;
  const surfacesAffected = new Set(allContent.map((c) => c.surface)).size;

  const selected = allContent.find((c) => c.id === selectedId);

  useEffect(() => {
    if (!selected) return;
    setTitle(selected.title);
    setBody(selected.body);
    setStartAt(toLocalInput(selected.scheduleStart));
    setEndAt(toLocalInput(selected.scheduleEnd));
  }, [selected]);

  if (isLoading) return <CardSkeleton />;
  if (isError) return <ErrorState message="Couldn't load the content calendar." onRetry={() => refetch()} />;

  function save(patch: { stage?: ContentStage; shiftHour?: boolean }, label: string) {
    if (!selected) return;
    let scheduleStart = fromLocalInput(startAt);
    let scheduleEnd = fromLocalInput(endAt);
    if (patch.shiftHour && scheduleStart) {
      const start = new Date(scheduleStart);
      start.setHours(start.getHours() + 1);
      scheduleStart = start.toISOString();
      if (scheduleEnd) {
        const end = new Date(scheduleEnd);
        end.setHours(end.getHours() + 1);
        scheduleEnd = end.toISOString();
      }
    }
    if ((patch.stage === "Scheduled" || label === "Reschedule") && !scheduleStart) {
      pushToast("Choose a start date and time", "error");
      return;
    }
    updateContent.mutate(
      {
        id: selected.id,
        patch: {
          title: title.trim() || selected.title,
          body,
          scheduleStart,
          scheduleEnd,
          ...(patch.stage ? { stage: patch.stage } : {}),
        },
      },
      {
        onSuccess: () => pushToast(`${selected.title} · ${label}`, "success"),
        onError: (err) => pushToast(err instanceof Error ? err.message : "Couldn't save that change", "error"),
      },
    );
  }

  if (selected) {
    const primary = selected.hasConflict ? "Resolve slot clash" : "Schedule publish";
    const secondary = CAL_ACTIONS.filter((a) => a !== primary);
    const at = ladderIndexFor(selected.status.label);
    const isHero = /hero|banner/i.test(selected.type);

    return (
      <div className={styles.wrap}>
        <button type="button" className={styles.backLink} onClick={() => setSelectedId(undefined)}>
          ← Back to library
        </button>

        <div className={styles.detailBoard}>
          <div className={styles.editorCol}>
            <Card className={styles.editorCard}>
              <div className={styles.editorTop}>
                <span className={styles.editorLabel}>Content editor</span>
                <Badge label={selected.status.label} tone={selected.status.tone} />
              </div>

              <div className={styles.fieldLabel}>Title</div>
              <input className={styles.titleInput} value={title} readOnly={!canEdit} onChange={(event) => setTitle(event.target.value)} />

              <div className={styles.fieldLabel}>Body</div>
              <textarea className={styles.bodyInput} readOnly={!canEdit} value={body} onChange={(event) => setBody(event.target.value)} />

              <div className={styles.fieldLabel}>Goes live</div>
              <input className={styles.titleInput} type="datetime-local" value={startAt} readOnly={!canEdit} onChange={(event) => setStartAt(event.target.value)} />

              <div className={styles.fieldLabel}>Expires</div>
              <input className={styles.titleInput} type="datetime-local" value={endAt} readOnly={!canEdit} onChange={(event) => setEndAt(event.target.value)} />

              {canEdit ? (
                <div className={styles.editorActions}>
                  <Button
                    size="sm"
                    variant="primary"
                    isLoading={updateContent.isPending}
                    onClick={() =>
                      save(
                        primary === "Resolve slot clash" ? { shiftHour: true, stage: "Scheduled" } : { stage: "Scheduled" },
                        primary,
                      )
                    }
                  >
                    {primary}
                  </Button>
                  {secondary.map((action) => (
                    <Button
                      key={action}
                      size="sm"
                      isLoading={updateContent.isPending}
                      onClick={() => {
                        if (action === "Unpublish") save({ stage: "Archived" }, action);
                        else if (action === "Resolve slot clash") save({ shiftHour: true, stage: "Scheduled" }, action);
                        else save({ stage: "Scheduled" }, action);
                      }}
                    >
                      {action}
                    </Button>
                  ))}
                </div>
              ) : null}
            </Card>

            <Card className={styles.ladderCard}>
              <div className={styles.ladderTitle}>Publishing ladder</div>
              <div className={styles.ladderRow}>
                {LADDER.map((step, i) => (
                  <div key={step} className={styles.ladderStep}>
                    <div className={styles.ladderStepInner}>
                      <span
                        className={styles.ladderBadge}
                        style={{
                          background: i < at ? "var(--brand)" : i === at ? "var(--amber-tx)" : "var(--soft)",
                          color: i <= at ? "#fff" : "var(--mu)",
                        }}
                      >
                        {i + 1}
                      </span>
                      <div className={styles.ladderName}>{step}</div>
                    </div>
                    {i < LADDER.length - 1 ? <span className={styles.ladderArrow}>›</span> : null}
                  </div>
                ))}
              </div>
              <div className={styles.ladderNext}>
                {at < LADDER.length - 1 ? `Next: ${LADDER[at + 1]}` : "This is the final stage"}
              </div>
            </Card>
          </div>

          <div className={styles.previewCol}>
            <div className={styles.editorLabel}>Customer app preview</div>
            <div className={styles.phone}>
              <div className={styles.phoneNotch}>
                <div className={styles.phoneNotchPill} />
              </div>
              <div className={styles.phoneScreen}>
                {isHero ? (
                  <div className={styles.previewHero}>
                    <div className={styles.previewHeroTitle}>{selected.title}</div>
                    <div className={styles.previewHeroKind}>{selected.type}</div>
                  </div>
                ) : (
                  <div className={styles.previewText}>
                    <div className={styles.previewTextTitle}>{selected.title}</div>
                    <div className={styles.previewTextBody}>{body || "No body copy yet."}</div>
                  </div>
                )}
                <div className={styles.previewFiller}>
                  <div className={styles.previewFillerLine} />
                  <div className={styles.previewFillerRow}>
                    <div className={styles.previewFillerBlock} />
                    <div className={styles.previewFillerBlock} />
                    <div className={styles.previewFillerBlock} />
                  </div>
                  <div className={styles.previewFillerLine2} />
                  <div className={styles.previewFillerTall} />
                </div>
              </div>
            </div>
            <div className={styles.previewCaption}>Surrounding sections shown greyed for context</div>
          </div>

          <Card className={styles.propsCol}>
            <div className={styles.propsTitle}>Properties</div>
            <div className={styles.propsList}>
              <div>
                <div className={styles.propLabel}>Type</div>
                <div className={styles.propValue}>{selected.type}</div>
              </div>
              <div>
                <div className={styles.propLabel}>Surface</div>
                <div className={styles.propValue}>{selected.surface}</div>
              </div>
              <div>
                <div className={styles.propLabel}>Placement</div>
                <div className={styles.propValue}>{selected.placement}</div>
              </div>
              <div>
                <div className={styles.propLabel}>Date</div>
                <div className={styles.propValue}>{selected.date}</div>
              </div>
              <div>
                <div className={styles.propLabel}>Time</div>
                <div className={styles.propValue}>{selected.time}</div>
              </div>
              <div>
                <div className={styles.propLabel}>Owner</div>
                <div className={styles.propValue}>{selected.owner}</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <Card className={styles.hintCard}>
        <p className={styles.hint}>What goes live, and what comes down, across the next two weeks.</p>
      </Card>

      <KpiStrip
        moduleId="cms-cal"
        kpis={[
          { value: String(allContent.length), label: "Scheduled" },
          { value: String(goingLive), label: "Going live" },
          { value: String(expiring), label: "Expiring", color: expiring ? "var(--red-tx)" : undefined },
          { value: String(conflicts), label: "Conflicts", color: conflicts ? "var(--amber-tx)" : undefined },
          { value: String(surfacesAffected), label: "Surfaces affected" },
        ]}
      />

      <Card className={styles.flowCard}>
        <FlowStrip flow={FLOW} activeIndex={FLOW_AT} />
      </Card>

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        <div className={styles.tabsSpacer} />
        <ViewToggle view={view} onChange={setView} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`Nothing in "${tab}"`} />
      ) : view === "list" ? (
        <RecordsListTable
          columns={["Content", "Type", "Surface", "Placement", "Date", "Time", "Owner", "Status"]}
          rows={filtered.map(
            (item): WorkspaceRow => [
              item.title,
              item.type,
              item.surface,
              item.placement,
              item.date,
              item.time,
              item.owner,
              item.status,
            ]
          )}
          onRowClick={(i) => {
            setSelectedId(filtered[i]!.id);
            setView("workspace");
          }}
        />
      ) : (
        <div className={styles.timeline}>
          {Array.from(byDate.entries()).map(([date, items]) => (
            <div key={date} className={styles.dateGroup}>
              <div className={styles.dateLabel}>{date}</div>
              <div className={styles.dateItems}>
                {items.map((item: ScheduledContent) => (
                  <Card key={item.id} className={styles.item} data-conflict={item.hasConflict}>
                    <button type="button" className={styles.itemBtn} onClick={() => setSelectedId(item.id)}>
                      <div className={styles.itemTop}>
                        <span className={styles.itemTime}>{item.time}</span>
                        <Badge label={item.status.label} tone={item.status.tone} />
                      </div>
                      <div className={styles.itemTitle}>{item.title}</div>
                      <div className={styles.itemMeta}>
                        {item.type} · {item.surface} · {item.placement}
                      </div>
                      <div className={styles.itemOwner}>{item.owner}</div>
                    </button>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
