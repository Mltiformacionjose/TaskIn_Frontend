import { announce } from "@/lib/announce";
import { celebrate } from "@/lib/celebrate";
import { formatShortDate, isOverdue } from "@/lib/dates";
import { errorMessage } from "@/services/errors";
import { updateTask } from "@/services/tasks";
/** @import { ListMember, Task, TaskStatus } from "@/types/api" */
import { TASK_STATUS } from "../status";

/**
 * Tarea mostrada en las vistas; `list_name` aparece cuando se mezclan listas (dashboard).
 *
 * @typedef {Task & { list_name?: string }} ViewTask
 */

/** @typedef {"list" | "calendar" | "kanban"} TaskView */

/** @type {{ value: TaskView; label: string; glyph: string }[]} */
export const VIEW_OPTIONS = [
  { value: "list", label: "Lista", glyph: "☷" },
  { value: "calendar", label: "Calendario", glyph: "▦" },
  { value: "kanban", label: "Kanban", glyph: "▤" },
];

/**
 * Se llama tras cambiar un estado; `error` si la API lo rechazó.
 *
 * @typedef {(error?: string) => void} OnChanged
 */

/**
 * @typedef {Object} ViewProps
 * @property {ViewTask[]} tasks
 * @property {ListMember[]} [members] Miembros de la lista, para mostrar responsables (solo en el detalle de una lista compartida).
 * @property {boolean} [showList] Mostrar la columna o el dato «Lista» (dashboard).
 * @property {OnChanged} onChanged
 */

/**
 * @param {Task} task
 * @returns {string}
 */
export function taskHref(task) {
  return `/lists/${task.list_id}/tasks/${task.id}`;
}

/**
 * Cambia el estado en la API, lo anuncia a los lectores de pantalla y celebra si se completa.
 *
 * @param {Task} task
 * @param {TaskStatus} status
 * @param {OnChanged} onChanged
 * @returns {Promise<void>}
 */
export async function changeStatus(task, status, onChanged) {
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

/**
 * Texto bajo el título de una tarjeta del Kanban: lista (si se mezclan) y situación de la fecha.
 *
 * @param {ViewTask} task
 * @param {boolean} [showList]
 * @returns {string}
 */
export function cardDetail(task, showList) {
  const where = showList && task.list_name ? `${task.list_name} · ` : "";
  if (task.status === "done") return `${where}completada`;
  if (!task.due_date) return `${where}sin fecha`;
  if (isOverdue(task.due_date, task.status)) return `${where}vencida`;
  return `${where}vence ${formatShortDate(task.due_date)}`;
}
