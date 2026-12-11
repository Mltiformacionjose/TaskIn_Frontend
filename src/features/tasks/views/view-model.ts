import { announce } from "@/lib/announce";
import { celebrate } from "@/lib/celebrate";
import { formatShortDate, isOverdue } from "@/lib/dates";
import { errorMessage } from "@/services/errors";
import { updateTask } from "@/services/tasks";
import type { ListMember, Task, TaskStatus } from "@/types/api";
import { TASK_STATUS } from "../status";

/** Tarea mostrada en las vistas; `list_name` aparece cuando se mezclan listas (dashboard). */
export type ViewTask = Task & { list_name?: string };

export type TaskView = "list" | "calendar" | "kanban";

export const VIEW_OPTIONS: { value: TaskView; label: string; glyph: string }[] = [
  { value: "list", label: "Lista", glyph: "☷" },
  { value: "calendar", label: "Calendario", glyph: "▦" },
  { value: "kanban", label: "Kanban", glyph: "▤" },
];

/** Se llama tras cambiar un estado; `error` si la API lo rechazó. */
export type OnChanged = (error?: string) => void;

export type ViewProps = {
  tasks: ViewTask[];
  /** Miembros de la lista, para mostrar responsables (solo en el detalle de una lista compartida). */
  members?: ListMember[];
  /** Mostrar la columna o el dato «Lista» (dashboard). */
  showList?: boolean;
  onChanged: OnChanged;
};

export function taskHref(task: Task): string {
  return `/lists/${task.list_id}/tasks/${task.id}`;
}

/** Cambia el estado en la API, lo anuncia a los lectores de pantalla y celebra si se completa. */
export async function changeStatus(task: Task, status: TaskStatus, onChanged: OnChanged): Promise<void> {
  if (status === task.status) return;
  try {
    await updateTask(task.id, { status });
    announce(`«${task.title}»: ${TASK_STATUS[status].label}.`);
    if (status === "done" && task.status !== "done") celebrate();
    onChanged();
  } catch (error) {
    onChanged(errorMessage(error));
  }
}

/** Texto bajo el título de una tarjeta del Kanban: lista (si se mezclan) y situación de la fecha. */
export function cardDetail(task: ViewTask, showList?: boolean): string {
  const where = showList && task.list_name ? `${task.list_name} · ` : "";
  if (task.status === "done") return `${where}completada`;
  if (!task.due_date) return `${where}sin fecha`;
  if (isOverdue(task.due_date, task.status)) return `${where}vencida`;
  return `${where}vence ${formatShortDate(task.due_date)}`;
}
