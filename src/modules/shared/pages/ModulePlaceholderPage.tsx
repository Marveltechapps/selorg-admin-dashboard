import { useLocation } from "react-router-dom";
import { MODULE_BREADCRUMBS, type ModuleId } from "@/constants/nav";
import { Card } from "@/components/ui/Card";
import styles from "./ModulePlaceholderPage.module.css";

/**
 * Stand-in for modules not yet built in this delivery phase. Labelled honestly as scheduled
 * work, not dressed up as a finished screen (request §52) — swapped for the real page module by
 * module as each phase lands.
 */
export function ModulePlaceholderPage() {
  const location = useLocation();
  const moduleId = location.pathname.slice(1).split("/")[0] as ModuleId;
  const breadcrumb = MODULE_BREADCRUMBS[moduleId];

  return (
    <Card className={styles.card}>
      <div className={styles.tag}>Scheduled — not yet built</div>
      <div className={styles.title}>{breadcrumb?.[1] ?? moduleId}</div>
      <p className={styles.desc}>
        This module is part of the approved design and is queued for a later delivery phase. The
        navigation, routing and role-based access for it are already wired up.
      </p>
    </Card>
  );
}
