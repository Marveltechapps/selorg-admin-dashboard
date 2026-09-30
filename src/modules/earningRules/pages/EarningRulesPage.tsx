import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Plus } from "lucide-react";
import { useEarningRules, useEarningRuleAction, useCreateEarningRule, useDeleteEarningRule } from "@/modules/earningRules/hooks/useEarningRules";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { parseRuleAmount } from "@/modules/earningRules/calculatePreview";
import { KpiStrip } from "@/components/ui/KpiStrip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, FieldLabel } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/EmptyState";
import { usePermission } from "@/hooks/usePermission";
import { useUiStore } from "@/store/uiStore";
import type { EarningRuleAction } from "@/services/earningRules/earningRuleService";
import styles from "./EarningRulesPage.module.css";

const EMPTY_RULE = { name: "", appliesTo: "Picker" as "Picker" | "Rider", component: "", condition: "", amount: "", scope: "Global" };

const TABS = ["Active rules", "Rider rules", "Picker rules", "Scheduled", "Conflicts"];
const PICKER_COMPONENTS = ["Fixed salary", "Overtime", "Incentive", "Deduction"];

function withPickerComponent(
  draft: typeof EMPTY_RULE,
  component: string,
): typeof EMPTY_RULE {
  if (component === "Fixed salary") {
    return {
      ...draft,
      component,
      name: draft.name || "Fixed monthly salary",
      condition: draft.condition || "Every calendar month",
      amount: draft.amount || "₹13,000",
    };
  }
  if (component === "Overtime") {
    return {
      ...draft,
      component,
      name: draft.name || "Overtime",
      condition: draft.condition || "Minutes worked beyond the scheduled shift",
      amount: draft.amount || "1.5x",
    };
  }
  return { ...draft, component };
}

export function EarningRulesPage() {
  const location = useLocation();
  const requestedTab = (location.state as { tab?: string } | null)?.tab;
  const { data: rules, isLoading, isError, refetch } = useEarningRules();
  const [tab, setTab] = useState(requestedTab && TABS.includes(requestedTab) ? requestedTab : TABS[0]);
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [previewUnits, setPreviewUnits] = useState("1");
  const [creating, setCreating] = useState(false);
  const [newRule, setNewRule] = useState({ ...EMPTY_RULE });
  const action = useEarningRuleAction();
  const removeRule = useDeleteEarningRule();
  const [pendingDelete, setPendingDelete] = useState(false);
  const createRule = useCreateEarningRule();
  const { can } = usePermission();
  const pushToast = useUiStore((s) => s.pushToast);

  const filtered = useMemo(() => {
    if (!rules) return [];
    switch (tab) {
      case "Rider rules":
        return rules.filter((r) => r.appliesTo === "Rider");
      case "Picker rules":
        return rules.filter((r) => r.appliesTo === "Picker");
      case "Scheduled":
        return rules.filter((r) => r.status.label.startsWith("Starts"));
      case "Conflicts":
        return rules.filter((r) => r.conflictWith);
      default:
        return rules.filter((r) => r.status.label === "Active" || r.status.label === "Pending approval");
    }
  }, [rules, tab]);

  const selected = rules?.find((r) => r.id === (selectedId ?? filtered[0]?.id));

  if (isLoading) return <CardSkeleton />;
  if (isError || !rules) return <ErrorState message="Couldn't load earning rules." onRetry={() => refetch()} />;

  const conflicts = rules.filter((r) => r.conflictWith).length;
  const canApprove = can("earn-rules", "approve");
  const canEdit = can("earn-rules", "edit");

  function submitCreate() {
    if (!newRule.name.trim() || !newRule.component.trim() || !newRule.condition.trim() || !newRule.amount.trim()) {
      pushToast("Name, component, condition, and amount are required", "error");
      return;
    }
    createRule.mutate(newRule, {
      onSuccess: () => {
        pushToast("Earning rule created", "success");
        setCreating(false);
        setNewRule({ ...EMPTY_RULE });
      },
      onError: () => pushToast("Couldn't create rule", "error"),
    });
  }

  function runAction(a: EarningRuleAction) {
    if (!selected) return;
    action.mutate(
      { id: selected.id, action: a },
      {
        onSuccess: () => pushToast(`${a}: ${selected.name}`, "success"),
        onError: () => pushToast(`Couldn't apply ${a}`, "error"),
      }
    );
  }

  const salaryAmount = Number(
    (rules.find((r) => r.appliesTo === "Picker" && r.component === "Fixed salary" && r.status.label === "Active")?.amount ?? "₹13,000").replace(/[₹,]/g, ""),
  );
  const preview = selected ? parseRuleAmount(selected, Number.isFinite(salaryAmount) ? salaryAmount : 13_000) : null;
  const units = Number(previewUnits) || 0;

  return (
    <div className={styles.wrap}>
      <Card className={styles.hintCard}>
        <p className={styles.hint}>
          Picker pay is a fixed monthly salary of ₹13,000 plus overtime. Add a Picker rule with component Overtime — use 1.5x, or a flat rate such as ₹75 per hour. The latest active Overtime rule is what payroll uses. Rider rules stay separate.
        </p>
      </Card>

      <KpiStrip
        moduleId="earn-rules"
        kpis={[
          { value: String(rules.filter((r) => r.status.label === "Active").length), label: "Active rules" },
          { value: String(rules.filter((r) => r.appliesTo === "Rider").length), label: "Rider rules" },
          { value: String(rules.filter((r) => r.appliesTo === "Picker").length), label: "Picker rules" },
          { value: String(rules.filter((r) => r.status.label.startsWith("Starts")).length), label: "Scheduled" },
          { value: String(conflicts), label: "Conflicts", color: conflicts ? "var(--red-tx)" : undefined },
          { value: rules.find((r) => r.appliesTo === "Picker" && r.component === "Fixed salary" && r.status.label === "Active")?.amount ?? "₹13,000", label: "Picker salary" },
        ]}
      />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        {canEdit ? (
          <Button size="sm" variant="primary" onClick={() => setCreating(true)} style={{ marginLeft: "auto" }}>
            <Plus size={13} /> New rule
          </Button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={`No rules in "${tab}"`} />
      ) : (
        <div className={styles.board}>
          <Card className={styles.list}>
            {filtered.map((r) => (
              <button
                key={r.id}
                type="button"
                className={styles.listRow}
                data-selected={r.id === selected?.id}
                onClick={() => {
                  setSelectedId(r.id);
                  setPreviewUnits("1");
                }}
              >
                <div className={styles.listTop}>
                  <span className={styles.listName}>{r.name}</span>
                  <Badge label={r.status.label} tone={r.status.tone} />
                </div>
                <div className={styles.listMeta}>
                  {r.appliesTo} · {r.component} · {r.scope}
                </div>
              </button>
            ))}
          </Card>

          {selected && preview ? (
            <Card className={styles.detail}>
              <div className={styles.detailHeader}>
                <div>
                  <div className={styles.detailName}>{selected.name}</div>
                  <div className={styles.detailMeta}>
                    {selected.appliesTo} · {selected.component}
                  </div>
                </div>
                <div className={styles.detailBadges}>
                  <span className={styles.versionBadge}>{selected.version}</span>
                  <Badge label={selected.status.label} tone={selected.status.tone} />
                </div>
              </div>

              <div className={styles.formulaCard}>
                <div className={styles.formulaLabel}>If</div>
                <div className={styles.formulaIf}>{selected.condition}</div>
                <div className={styles.formulaLabel} style={{ marginTop: 14 }}>
                  Then apply
                </div>
                <div className={styles.formulaThen}>{selected.amount}</div>
              </div>

              {selected.conflictWith ? (
                <div className={styles.conflictBanner}>
                  <div className={styles.conflictTitle}>Conflict detected</div>
                  <div className={styles.conflictBody}>
                    {selected.conflictWith} covers the same window and scope. Resolve before the week closes.
                  </div>
                </div>
              ) : null}

              <div className={styles.previewCard}>
                <div className={styles.previewTitle}>Preview calculation</div>
                {preview.isPerUnit ? (
                  <div className={styles.previewRow}>
                    <Input
                      value={previewUnits}
                      onChange={(e) => setPreviewUnits(e.target.value.replace(/[^\d.]/g, ""))}
                      style={{ width: 90 }}
                      aria-label={`Number of ${preview.unit}`}
                    />
                    <span className={styles.previewUnit}>{preview.unit}</span>
                    <span className={styles.previewEquals}>=</span>
                    <span className={styles.previewResult}>₹{preview.compute(units).toLocaleString("en-IN")}</span>
                  </div>
                ) : (
                  <div className={styles.previewRow}>
                    <span className={styles.previewFlatLabel}>Flat amount, applied once per match:</span>
                    <span className={styles.previewResult}>{preview.flatAmount}</span>
                  </div>
                )}
                <div className={styles.previewFooter}>Rule version {selected.version} applied</div>
              </div>

              <div className={styles.actionsRow}>
                {canEdit ? (
                  <Button size="sm" onClick={() => runAction("Submit for approval")}>
                    Submit for approval
                  </Button>
                ) : null}
                {canApprove ? (
                  <Button size="sm" variant="primary" onClick={() => runAction("Approve rule")}>
                    Approve rule
                  </Button>
                ) : null}
                {canApprove ? (
                  <Button size="sm" onClick={() => runAction("Schedule rule")}>
                    Schedule rule
                  </Button>
                ) : null}
                {selected.conflictWith && canEdit ? (
                  <Button size="sm" onClick={() => runAction("Resolve conflict")}>
                    Resolve conflict
                  </Button>
                ) : null}
                {canEdit ? (
                  <Button size="sm" variant="danger" onClick={() => runAction("Expire rule")}>
                    Expire rule
                  </Button>
                ) : null}
                {canEdit ? (
                  <Button size="sm" variant="danger" onClick={() => setPendingDelete(true)}>
                    Delete rule
                  </Button>
                ) : null}
              </div>
            </Card>
          ) : null}
        </div>
      )}
      <Dialog
        open={creating}
        onOpenChange={(v) => { if (!v) setCreating(false); }}
        title="New earning rule"
        footer={
          <Button variant="primary" isLoading={createRule.isPending} onClick={submitCreate}>
            Create rule
          </Button>
        }
      >
        <div className={styles.editForm}>
          <div>
            <FieldLabel>Rule name</FieldLabel>
            <Input value={newRule.name} onChange={(e) => setNewRule((d) => ({ ...d, name: e.target.value }))} placeholder="e.g. Peak hour bonus" />
          </div>
          <div>
            <FieldLabel>Applies to</FieldLabel>
            <select
              className={styles.select}
              value={newRule.appliesTo}
              onChange={(e) => setNewRule((d) => ({ ...d, appliesTo: e.target.value as "Picker" | "Rider" }))}
            >
              <option value="Picker">Picker</option>
              <option value="Rider">Rider</option>
            </select>
          </div>
          <div>
            <FieldLabel>Component</FieldLabel>
            {newRule.appliesTo === "Picker" ? (
              <select
                className={styles.select}
                value={newRule.component}
                onChange={(e) => setNewRule((d) => withPickerComponent(d, e.target.value))}
              >
                <option value="">Select a component</option>
                {PICKER_COMPONENTS.map((component) => (
                  <option key={component} value={component}>{component}</option>
                ))}
              </select>
            ) : (
              <Input value={newRule.component} onChange={(e) => setNewRule((d) => ({ ...d, component: e.target.value }))} placeholder="e.g. Base order earning" />
            )}
          </div>
          <div>
            <FieldLabel>Condition (If…)</FieldLabel>
            <Input value={newRule.condition} onChange={(e) => setNewRule((d) => ({ ...d, condition: e.target.value }))} placeholder="e.g. Every completed delivery" />
          </div>
          <div>
            <FieldLabel>Amount (Then apply…)</FieldLabel>
            <Input
              value={newRule.amount}
              onChange={(e) => setNewRule((d) => ({ ...d, amount: e.target.value }))}
              placeholder={newRule.component === "Overtime" ? "1.5x or ₹75 per hour" : "e.g. ₹13,000 or ₹32"}
            />
          </div>
          <div>
            <FieldLabel>Scope</FieldLabel>
            <Input value={newRule.scope} onChange={(e) => setNewRule((d) => ({ ...d, scope: e.target.value }))} placeholder="e.g. Global" />
          </div>
        </div>
      </Dialog>
      <ConfirmDialog
        open={pendingDelete}
        onOpenChange={setPendingDelete}
        title={`Delete ${selected?.name ?? "this rule"}?`}
        description="This removes the earning rule. Payroll will stop using it."
        confirmLabel="Delete rule"
        tone="danger"
        isLoading={removeRule.isPending}
        onConfirm={() => {
          if (!selected) return;
          removeRule.mutate(selected.id, {
            onSuccess: () => {
              pushToast(`${selected.name} deleted`, "success");
              setPendingDelete(false);
            },
            onError: () => pushToast("Couldn't delete this rule", "error"),
          });
        }}
      />
    </div>
  );
}
