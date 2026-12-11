"use client";

import { ButtonLink } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import { ExportCalendarButton } from "@/features/tasks/export-calendar-button";
import { STATUS_ORDER, TASK_STATUS } from "@/features/tasks/status";
import { TaskViews, VIEW_OPTIONS } from "@/features/tasks/task-views";
import { getTasks } from "@/services/tasks";
import type { ListMember, Task, TaskList } from "@/types/api";
import { parseAssignee, type AssigneeFilter, type StatusFilter } from "./list-detail-model";
import type { useListDetail } from "./use-list-detail";

type Detail = ReturnType<typeof useListDetail>;

type ListTasksPanelProps = {
  list: TaskList;
  members: ListMember[];
  all: Task[];
  currentUserId: number;
  detail: Detail;
};

/** Panel «Tareas»: exportar, nueva tarea, vista, filtros y las tareas en la vista elegida. */
export function ListTasksPanel({ list, members, all, currentUserId, detail }: ListTasksPanelProps) {
  const shared = list.list_type === "shared";
  return (
    <Panel
      title="Tareas"
      description="Ordenadas por fecha de vencimiento; las que no tienen fecha, al final."
      actions={
        <div className="flex flex-wrap justify-end gap-2.5">
          <ExportCalendarButton
            calendarName={`TaskIn · ${list.name}`}
            filename={`taskin-lista-${list.id}.ics`}
            loadTasks={() => getTasks(list.id).then((ts) => ts.map((t) => ({ ...t, list_name: list.name })))}
          />
          <ButtonLink href={`/lists/${list.id}/tasks/new`}><span aria-hidden="true">＋</span> Nueva tarea</ButtonLink>
        </div>
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Vista de las tareas" value={detail.view} onChange={detail.setView} options={VIEW_OPTIONS} />
        <TaskFilters
          filter={detail.filter}
          onFilter={detail.changeFilter}
          assignee={detail.assignee}
          onAssignee={detail.changeAssignee}
          members={shared ? members : null}
          currentUserId={currentUserId}
        />
      </div>
      <TaskResults detail={detail} all={all} members={shared ? members : undefined} />
    </Panel>
  );
}

type TaskFiltersProps = {
  filter: StatusFilter;
  onFilter: (value: StatusFilter) => void;
  assignee: AssigneeFilter;
  onAssignee: (value: AssigneeFilter) => void;
  /** Miembros para filtrar por responsable; null en listas personales (no hay responsables). */
  members: ListMember[] | null;
  currentUserId: number;
};

function TaskFilters({ filter, onFilter, assignee, onAssignee, members, currentUserId }: TaskFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Segmented
        label="Filtrar por estado"
        value={filter}
        onChange={onFilter}
        options={[{ value: "all", label: "Todas" }, ...STATUS_ORDER.map((s) => ({ value: s, label: TASK_STATUS[s].label }))]}
      />
      {members && (
        <FilterSelect aria-label="Filtrar por responsable" value={String(assignee)} onChange={(e) => onAssignee(parseAssignee(e.target.value))}>
          <option value="all">Responsable: todos</option>
          <option value="none">Sin responsable</option>
          {members.map((m) => (
            <option key={m.user_id} value={m.user_id}>
              {m.user_id === currentUserId ? `${m.username} (tú)` : m.username}
            </option>
          ))}
        </FilterSelect>
      )}
    </div>
  );
}

/** Las tareas filtradas, o un mensaje si no hay ninguna. */
function TaskResults({ detail, all, members }: { detail: Detail; all: Task[]; members?: ListMember[] }) {
  const { load, reload } = detail.filtered;
  if (load.status !== "ready") return <LoadState load={load} loading="Cargando tareas…" onRetry={reload} />;

  const tasks = detail.visibleTasks(load.data, all);
  if (tasks.length === 0 && detail.view !== "calendar") {
    return (
      <p className="rounded-panel border border-dashed border-line p-6 text-center text-sm text-muted">
        {all.length === 0 ? "Esta lista aún no tiene tareas. Crea la primera con «Nueva tarea»." : "No hay tareas con estos filtros."}
      </p>
    );
  }
  return <TaskViews view={detail.view} tasks={tasks} members={members} onChanged={detail.refresh} />;
}
