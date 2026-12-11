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
/** @import { ListMember, Task, TaskList } from "@/types/api" */
import { parseAssignee } from "./list-detail-model";
/** @import { AssigneeFilter, StatusFilter } from "./list-detail-model" */
/** @import { useListDetail } from "./use-list-detail" */
import shared from "@/styles/shared.module.css";
import styles from "./list-tasks-panel.module.css";

/** @typedef {ReturnType<typeof useListDetail>} Detail */

/**
 * @typedef {Object} ListTasksPanelProps
 * @property {TaskList} list
 * @property {ListMember[]} members
 * @property {Task[]} all
 * @property {number} currentUserId
 * @property {Detail} detail
 */

/**
 * Panel «Tareas»: exportar, nueva tarea, vista, filtros y las tareas en la vista elegida.
 *
 * @param {ListTasksPanelProps} props
 */
export function ListTasksPanel({ list, members, all, currentUserId, detail }) {
  const shared = list.list_type === "shared";
  return (
    <Panel
      title="Tareas"
      description="Ordenadas por fecha de vencimiento; las que no tienen fecha, al final."
      actions={
        <div className={styles.actions}>
          <ExportCalendarButton
            calendarName={`TaskIn · ${list.name}`}
            filename={`taskin-lista-${list.id}.ics`}
            loadTasks={() => getTasks(list.id).then((ts) => ts.map((t) => ({ ...t, list_name: list.name })))}
          />
          <ButtonLink href={`/lists/${list.id}/tasks/new`}><span aria-hidden="true">＋</span> Nueva tarea</ButtonLink>
        </div>
      }
    >
      <div className={styles.toolbar}>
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

/**
 * @typedef {Object} TaskFiltersProps
 * @property {StatusFilter} filter
 * @property {(value: StatusFilter) => void} onFilter
 * @property {AssigneeFilter} assignee
 * @property {(value: AssigneeFilter) => void} onAssignee
 * @property {ListMember[] | null} members Miembros para filtrar por responsable; null en listas personales (no hay responsables).
 * @property {number} currentUserId
 */

/** @param {TaskFiltersProps} props */
function TaskFilters({ filter, onFilter, assignee, onAssignee, members, currentUserId }) {
  return (
    <div className={styles.filters}>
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

/**
 * Las tareas filtradas, o un mensaje si no hay ninguna.
 *
 * @param {{ detail: Detail; all: Task[]; members?: ListMember[] }} props
 */
function TaskResults({ detail, all, members }) {
  const { load, reload } = detail.filtered;
  if (load.status !== "ready") return <LoadState load={load} loading="Cargando tareas…" onRetry={reload} />;

  const tasks = detail.visibleTasks(load.data, all);
  if (tasks.length === 0 && detail.view !== "calendar") {
    return (
      <p className={shared.empty}>
        {all.length === 0 ? "Esta lista aún no tiene tareas. Crea la primera con «Nueva tarea»." : "No hay tareas con estos filtros."}
      </p>
    );
  }
  return <TaskViews view={detail.view} tasks={tasks} members={members} onChanged={detail.refresh} />;
}
