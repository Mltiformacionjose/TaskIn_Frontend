"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import { ExportCalendarButton } from "@/features/tasks/export-calendar-button";
import { TaskViews, VIEW_OPTIONS, type TaskView } from "@/features/tasks/task-views";
import { useLoad } from "@/hooks/use-load";
import { getMyTasks } from "@/services/tasks";
import type { MyTasksScope } from "@/types/api";

const SCOPE_OPTIONS: { value: MyTasksScope; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "created", label: "Creadas por mí" },
  { value: "assigned", label: "Asignadas a mí" },
];

/**
 * Panel «Mis tareas» de WF-001: tareas de todas mis listas, todas, creadas por mí o asignadas a mí
 * (GET /me/tasks), en vista Lista, Calendario o Kanban.
 */
export function MyTasksPanel({ onChanged }: { onChanged: () => void }) {
  const [scope, setScope] = useState<MyTasksScope>("all");
  const [view, setView] = useState<TaskView>("list");
  const [error, setError] = useState<string | null>(null);
  const { load, reload } = useLoad(() => getMyTasks(scope), scope);

  const changed = (e?: string) => {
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
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Vista de mis tareas" value={view} onChange={setView} options={VIEW_OPTIONS} />
        <Segmented label="Qué tareas mostrar" value={scope} onChange={setScope} options={SCOPE_OPTIONS} />
      </div>
      {error && <Alert>{error}</Alert>}
      {load.status !== "ready" ? (
        <LoadState load={load} loading="Cargando tareas…" onRetry={reload} />
      ) : load.data.length === 0 && view !== "calendar" ? (
        <p className="rounded-panel border border-dashed border-line p-6 text-center text-sm text-muted">No hay tareas en esta selección.</p>
      ) : (
        <TaskViews view={view} tasks={load.data} showList onChanged={changed} />
      )}
    </Panel>
  );
}
