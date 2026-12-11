import { TaskCalendarView } from "./views/task-calendar-view";
import { TaskKanbanView } from "./views/task-kanban-view";
import { TaskListView } from "./views/task-list-view";
/** @import { TaskView, ViewProps } from "./views/view-model" */

export { VIEW_OPTIONS } from "./views/view-model";
/** @typedef {import("./views/view-model").TaskView} TaskView */
/** @typedef {import("./views/view-model").ViewTask} ViewTask */

/**
 * Muestra las tareas en la vista elegida: Lista, Calendario o Kanban (cada una en `views/`).
 *
 * @param {ViewProps & { view: TaskView }} props
 */
export function TaskViews({ view, ...props }) {
  if (view === "calendar") return <TaskCalendarView {...props} />;
  if (view === "kanban") return <TaskKanbanView {...props} />;
  return <TaskListView {...props} />;
}
