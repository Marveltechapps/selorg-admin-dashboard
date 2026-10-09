import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Plus } from "lucide-react";
import { useEarningRules, useEarningRuleAction, useCreateEarningRule, useDeleteEarningRule, useUpdateEarningRule } from "@/modules/earningRules/hooks/useEarningRules";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { parseRuleAmount } from "@/modules/earningRules/calculatePreview";
import { PICKER_COMPONENTS, ruleProblem, type RuleDraft } from "@/modules/earningRules/ruleValidation";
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
import { useOpsConnection } from "@/modules/monitoring/hooks/useOpsRealtime";
import { LiveBar } from "@/modules/bulkDelivery/opsParts";
import styles from "./EarningRulesPage.module.css";

const EMPTY_RULE: RuleDraft = { name: "", appliesTo: "Picker", component: "", condition: "", amount: "", scope: "Global" };

const TABS = ["Active rules", "Rider rules", "Picker rules", "Scheduled", "Conflicts"];

const errorText = (err: unknown) => (err instanceof Error ? err.message : "unknown error");

function withPickerComponent(draft: RuleDraft, component: string): RuleDraft {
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
  const { data: rules, isLoading, isError, refetch, dataUpdatedAt } = useEarningRules();
  const connected = useOpsConnection();
  const [tab, setTab] = useState(requestedTab && TABS.includes(requestedTab) ? requestedTab : TABS[0]);
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [previewUnits, setPreviewUnits] = useState("1");
  const [form, setForm] = useState<{ mode: "create" | "edit"; id?: string } | null>(null);
  const [newRule, setNewRule] = useState<RuleDraft>({ ...EMPTY_RULE });
  const [showProblems, setShowProblems] = useState(false);
  const action = useEarningRuleAction();
  const removeRule = useDeleteEarningRule();
  const [pendingDelete, setPendingDelete] = useState(false);
  const [pendingExpire, setPendingExpire] = useState(false);
  const createRule = useCreateEarningRule();
  const updateRule = useUpdateEarningRule();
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
  const canCreate = can("earn-rules", "create");
  const canDelete = can("earn-rules", "delete");
  const problem = form ? ruleProblem(newRule) : null;
  const saving = createRule.isPending || updateRule.isPending;
  const lockedKind = form?.mode === "edit" && !!rules.find((r) => r.id === form.id)?.builtIn;

  function openCreate() {
    setNewRule({ ...EMPTY_RULE });
    setShowProblems(false);
    setForm({ mode: "create" });
  }

  function openEdit() {
    if (!selected) return;
    const { name, appliesTo, component, condition, amount, scope } = selected;
    setNewRule({ name, appliesTo, component, condition, amount, scope });
    setShowProblems(false);
    setForm({ mode: "edit", id: selected.id });
  }

  function closeForm() {
    setForm(null);
    setNewRule({ ...EMPTY_RULE });
  }

  function submitForm() {
    if (!form) return;
    if (problem) {
      setShowProblems(true);
      return;
    }
    const draft = { ...newRule, name: newRule.name.trim(), component: newRule.component.trim(), condition: newRule.condition.trim(), amount: newRule.amount.trim(), scope: newRule.scope.trim() };
    if (form.mode === "create") {
      createRule.mutate(draft, {
        onSuccess: (rule) => {
          pushToast(`${draft.name} created`, "success");
          setSelectedId(rule?.id);
          setTab(draft.appliesTo === "Rider" ? "Rider rules" : "Picker rules");
          closeForm();
        },
        onError: (err) => pushToast(`Couldn't create rule: ${errorText(err)}`, "error"),
      });
      return;
    }
    const original = rules?.find((r) => r.id === form.id);
    const changed = Object.fromEntries(
      (Object.keys(draft) as Array<keyof RuleDraft>).filter((k) => draft[k] !== original?.[k]).map((k) => [k, draft[k]]),
    );
    if (Object.keys(changed).length === 0) {
      pushToast("No changes to save", "info");
      closeForm();
      return;
    }
    updateRule.mutate(
      { id: form.id!, input: changed },
      {
        onSuccess: (rule) => {
          pushToast(`${draft.name} updated${rule?.version ? ` — now ${rule.version}` : ""}`, "success");
          closeForm();
        },
        onError: (err) => pushToast(`Couldn't save changes: ${errorText(err)}`, "error"),
      },
    );
  }

  function runAction(a: EarningRuleAction, done?: () => void) {
    if (!selected) return;
    const name = selected.name;
    action.mutate(
      { id: selected.id, action: a },
      {
        onSuccess: (rule) => {
          pushToast(`${name} — ${rule?.status?.label ?? a}`, "success");
          done?.();
        },
        onError: (err) => pushToast(`Couldn't ${a.toLowerCase()}: ${errorText(err)}`, "error"),
      }
    );
  }

  const salaryRule = rules.find((r) => r.appliesTo === "Picker" && r.component === "Fixed salary" && r.status.label === "Active");
  const salaryAmount = Number((salaryRule?.amount ?? "0").replace(/[₹,]/g, ""));
  const isExpired = selected?.status.label === "Expired";
  const isPending = selected?.status.label === "Pending approval";
  const preview = selected ? parseRuleAmount(selected, Number.isFinite(salaryAmount) ? salaryAmount : 0) : null;
  const units = Number(previewUnits) || 0;

  return (
    <div className={styles.wrap}>
      <Card className={styles.hintCard}>
        <p className={styles.hint}>
          {salaryRule
            ? `Picker pay is a fixed monthly salary of ${salaryRule.amount} plus overtime.`
            : "No active Fixed salary rule — payroll pays pickers ₹0 base salary until one is active."} Add a Picker rule with component Overtime — use 1.5x, or a flat rate such as ₹75 per hour. The latest active Overtime rule is what payroll uses. Rider rules stay separate.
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
          { value: salaryRule?.amount ?? "Not set", label: "Picker salary", color: salaryRule ? undefined : "var(--red-tx)" },
        ]}
      />
      <LiveBar
        connected={connected}
        updatedAt={dataUpdatedAt}
        hint={connected ? "Updates as soon as a rule is created, edited, approved or expires." : "Socket reconnecting — refreshing on a short timer."}
      />

      <div className={styles.tabs}>
        {TABS.map((t) => (
          <button key={t} type="button" className={styles.tabChip} data-active={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
        {canCreate ? (
          <Button size="sm" variant="primary" onClick={openCreate} style={{ marginLeft: "auto" }}>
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
                {canEdit && !isExpired ? (
                  <Button size="sm" onClick={openEdit}>
                    Edit rule
                  </Button>
                ) : null}
                {canEdit && !isExpired && !isPending ? (
                  <Button size="sm" disabled={action.isPending} onClick={() => runAction("Submit for approval")}>
                    Submit for approval
                  </Button>
                ) : null}
                {canApprove && isPending ? (
                  <Button size="sm" variant="primary" disabled={action.isPending} onClick={() => runAction("Approve rule")}>
                    Approve rule
                  </Button>
                ) : null}
                {canApprove && isPending ? (
                  <Button size="sm" disabled={action.isPending} onClick={() => runAction("Schedule rule")}>
                    Schedule rule
                  </Button>
                ) : null}
                {selected.conflictWith && canEdit && !isExpired ? (
                  <Button size="sm" disabled={action.isPending} onClick={() => runAction("Resolve conflict")}>
                    Resolve conflict
                  </Button>
                ) : null}
                {canEdit && !isExpired && !selected.builtIn ? (
                  <Button size="sm" variant="danger" onClick={() => setPendingExpire(true)}>
                    Expire rule
                  </Button>
                ) : null}
                {canDelete && !selected.builtIn ? (
                  <Button size="sm" variant="danger" onClick={() => setPendingDelete(true)}>
                    Delete rule
                  </Button>
                ) : null}
              </div>
              {selected.builtIn ? (
                <div className={styles.previewFooter}>Built-in payroll rule — edit the amount to change pay; it cannot be expired or deleted.</div>
              ) : null}
            </Card>
          ) : null}
        </div>
      )}
      <Dialog
        open={form !== null}
        onOpenChange={(v) => { if (!v) closeForm(); }}
        title={form?.mode === "edit" ? `Edit ${rules.find((r) => r.id === form.id)?.name ?? "rule"}` : "New earning rule"}
        description={form?.mode === "edit" ? "Saving creates a new version of this rule. Payroll uses the latest active version." : undefined}
        footer={
          <Button variant="primary" isLoading={saving} disabled={saving || (showProblems && !!problem)} onClick={submitForm}>
            {form?.mode === "edit" ? "Save changes" : "Create rule"}
          </Button>
        }
      >
        <div className={styles.editForm}>
          <div>
            <FieldLabel>Rule name</FieldLabel>
            <Input value={newRule.name} maxLength={80} onChange={(e) => setNewRule((d) => ({ ...d, name: e.target.value }))} placeholder="e.g. Peak hour bonus" />
          </div>
          <div>
            <FieldLabel>Applies to</FieldLabel>
            <select
              className={styles.select}
              value={newRule.appliesTo}
              disabled={lockedKind}
              onChange={(e) => setNewRule((d) => ({ ...d, appliesTo: e.target.value as "Picker" | "Rider", component: "" }))}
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
                disabled={lockedKind}
                onChange={(e) => setNewRule((d) => (form?.mode === "edit" ? { ...d, component: e.target.value } : withPickerComponent(d, e.target.value)))}
              >
                <option value="">Select a component</option>
                {PICKER_COMPONENTS.map((component) => (
                  <option key={component} value={component}>{component}</option>
                ))}
              </select>
            ) : (
              <Input value={newRule.component} maxLength={60} onChange={(e) => setNewRule((d) => ({ ...d, component: e.target.value }))} placeholder="e.g. Base order earning" />
            )}
          </div>
          <div>
            <FieldLabel>Condition (If…)</FieldLabel>
            <Input value={newRule.condition} maxLength={200} onChange={(e) => setNewRule((d) => ({ ...d, condition: e.target.value }))} placeholder="e.g. Every completed delivery" />
          </div>
          <div>
            <FieldLabel>Amount (Then apply…)</FieldLabel>
            <Input
              value={newRule.amount}
              maxLength={60}
              onChange={(e) => setNewRule((d) => ({ ...d, amount: e.target.value }))}
              placeholder={newRule.component === "Overtime" ? "1.5x or ₹75 per hour" : "e.g. ₹13,000 or ₹32"}
            />
          </div>
          <div>
            <FieldLabel>Scope</FieldLabel>
            <Input value={newRule.scope} maxLength={60} onChange={(e) => setNewRule((d) => ({ ...d, scope: e.target.value }))} placeholder="e.g. Global" />
          </div>
          {showProblems && problem ? (
            <p role="alert" style={{ color: "var(--red-tx)", fontSize: 12, margin: 0 }}>{problem}</p>
          ) : null}
        </div>
      </Dialog>
      <ConfirmDialog
        open={pendingExpire}
        onOpenChange={setPendingExpire}
        title={`Expire ${selected?.name ?? "this rule"}?`}
        description="Payroll stops applying this rule from the next calculation. It stays in history and cannot be edited afterwards."
        confirmLabel="Expire rule"
        tone="danger"
        isLoading={action.isPending}
        onConfirm={() => runAction("Expire rule", () => setPendingExpire(false))}
      />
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
          const name = selected.name;
          removeRule.mutate(selected.id, {
            onSuccess: () => {
              pushToast(`${name} deleted`, "success");
              setPendingDelete(false);
              setSelectedId(undefined);
            },
            onError: (err) => pushToast(`Couldn't delete ${name}: ${errorText(err)}`, "error"),
          });
        }}
      />
    </div>
  );
}
