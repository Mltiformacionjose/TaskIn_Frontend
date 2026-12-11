"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import { ExportCalendarButton } from "@/features/tasks/export-calendar-button";
import { TaskViews, VIEW_OPTIONS } from "@/features/tasks/task-views";
/** @import { TaskView } from "@/features/tasks/task-views" */
import { useLoad } from "@/hooks/use-load";
import { getMyTasks } from "@/services/tasks";
/** @import { MyTasksScope } from "@/types/api" */
import shared from "@/styles/shared.module.css";
import styles from "./my-tasks-panel.module.css";

/** @type {{ value: MyTasksScope; label: string }[]} */
const SCOPE_OPTIONS = [
  { value: "all", label: "Todas" },
  { value: "created", label: "Creadas por mí" },
  { value: "assigned", label: "Asignadas a mí" },
];

/**
 * Panel «Mis tareas» de WF-001: tareas de todas mis listas, todas, creadas por mí o asignadas a mí
 * (GET /me/tasks), en vista Lista, Calendario o Kanban.
 *
 * @param {{ onChanged: () => void }} props
 */
export function MyTasksPanel({ onChanged }) {
  const [scope, setScope] = useState(/** @type {MyTasksScope} */ ("all"));
  const [view, setView] = useState(/** @type {TaskView} */ ("list"));
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const { load, reload } = useLoad(() => getMyTasks(scope), scope);

  /** @param {string} [e] */
  const changed = (e) => {
    setError(e ?? null);
    reload();
    onChanged();
  };

  return (
    <Panel
      title="Mis tareas"
      description="Consulta lo que has creado y lo que tienes asignado."
      actions={<ExportCalendarButton calendarName="TaskIn · Mis tareas" filename="taskin-mis-tareas.ics" loadTasks={() => getMyTasks(scope)} />}
    >
      <div className={styles.toolbar}>
        <Segmented label="Vista de mis tareas" value={view} onChange={setView} options={VIEW_OPTIONS} />
        <Segmented label="Qué tareas mostrar" value={scope} onChange={setScope} options={SCOPE_OPTIONS} />
      </div>
      {error && <Alert>{error}</Alert>}
      {load.status !== "ready" ? (
        <LoadState load={load} loading="Cargando tareas…" onRetry={reload} />
      ) : load.data.length === 0 && view !== "calendar" ? (
        <p className={shared.empty}>No hay tareas en esta selección.</p>
      ) : (
        <TaskViews view={view} tasks={load.data} showList onChanged={changed} />
      )}
    </Panel>
  );
}
