"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ButtonLink } from "@/components/ui/button";
import { LoadState } from "@/components/ui/load-state";
import { useSession } from "@/features/auth/session-provider";
import { useLoad } from "@/hooks/use-load";
import { getSettings } from "@/services/auth";
import { getDashboard } from "@/services/dashboard";
import { getLists } from "@/services/lists";
/** @import { Dashboard, ListSummary } from "@/types/api" */
import { DashboardPanels, DashboardTotals } from "./dashboard-panels";
import { MyTasksPanel } from "./my-tasks-panel";
import { WelcomeChecklist } from "./welcome-checklist";
import styles from "./dashboard-screen.module.css";

/**
 * @typedef {Object} Data
 * @property {Dashboard} dashboard
 * @property {ListSummary[]} lists
 * @property {number} dueSoonDays
 */

/** @returns {Promise<Data>} */
function loadDashboard() {
  return Promise.all([getDashboard(), getLists(), getSettings()]).then(([dashboard, lists, settings]) => ({
    dashboard,
    lists,
    dueSoonDays: settings.due_soon_days,
  }));
}

/**
 * WF-001 Dashboard (RF-26, RF-37, RF-38): totales de mis tareas, «Mis tareas», próximas (según la
 * antelación de Ajustes; RF-27) y vencidas, y el resumen de creadas y asignadas. Sin periodo (P-10).
 * Esta pantalla solo compone: cada bloque está en `dashboard-panels.jsx` y `my-tasks-panel.jsx`.
 */
export function DashboardScreen() {
  const { user } = useSession();
  const { load, reload } = useLoad(loadDashboard);
  const data = load.status === "ready" ? load.data : null;
  const defaultList = data?.lists.find((l) => l.is_default);

  return (
    <>
      <PageHeader
        eyebrow="Espacio personal"
        title={`Hola, ${user.username}`}
        description="Este es el resumen de tus tareas."
        actions={
          defaultList && <ButtonLink href={`/lists/${defaultList.id}/tasks/new`}><span aria-hidden="true">＋</span> Crear tarea</ButtonLink>
        }
      />
      <div className={styles.screen}>
        {data && <WelcomeChecklist lists={data.lists} />}
        {data ? <DashboardTotals dashboard={data.dashboard} /> : <LoadState load={load} loading="Cargando resumen…" onRetry={reload} />}
        {/* Fuera del bloque anterior: «Mis tareas» se pide a la vez que el resumen, no después. */}
        <MyTasksPanel onChanged={reload} />
        {data && <DashboardPanels dashboard={data.dashboard} lists={data.lists} dueSoonDays={data.dueSoonDays} />}
      </div>
    </>
  );
}
