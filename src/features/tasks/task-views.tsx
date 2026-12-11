import { TaskCalendarView } from "./views/task-calendar-view";
import { TaskKanbanView } from "./views/task-kanban-view";
import { TaskListView } from "./views/task-list-view";
import type { TaskView, ViewProps } from "./views/view-model";

export { VIEW_OPTIONS, type TaskView, type ViewTask } from "./views/view-model";

/** Muestra las tareas en la vista elegida: Lista, Calendario o Kanban (cada una en `views/`). */
export function TaskViews({ view, ...props }: ViewProps & { view: TaskView }) {
  if (view === "calendar") return <TaskCalendarView {...props} />;
  if (view === "kanban") return <TaskKanbanView {...props} />;
  return <TaskListView {...props} />;
}
