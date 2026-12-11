/** @import { Id, MyTask, MyTasksScope, Task, TaskCreateInput, TaskStatus, TaskUpdateInput } from "@/types/api" */
import { request } from "./http";

/**
 * GET /lists/{list_id}/tasks — RF-21, RF-23. Filtro opcional por estado;
 * ordenadas por fecha límite, las que no tienen fecha al final.
 *
 * @param {Id} listId
 * @param {TaskStatus} [status]
 * @returns {Promise<Task[]>}
 */
export function getTasks(listId, status) {
  const query = status ? `?status=${status}` : "";
  return request(`/lists/${listId}/tasks${query}`);
}

/**
 * POST /lists/{list_id}/tasks — RF-19, RF-20.
 *
 * @param {Id} listId
 * @param {TaskCreateInput} input
 * @returns {Promise<Task>}
 */
export function createTask(listId, input) {
  return request(`/lists/${listId}/tasks`, { method: "POST", body: input });
}

/**
 * GET /tasks/{task_id} — RF-21.
 *
 * @param {Id} taskId
 * @returns {Promise<Task>}
 */
export function getTask(taskId) {
  return request(`/tasks/${taskId}`);
}

/**
 * PATCH /tasks/{task_id} — RF-19, RF-22, RF-24.
 *
 * @param {Id} taskId
 * @param {TaskUpdateInput} input
 * @returns {Promise<Task>}
 */
export function updateTask(taskId, input) {
  return request(`/tasks/${taskId}`, { method: "PATCH", body: input });
}

/**
 * DELETE /tasks/{task_id} — RF-19, RF-30. Va a la papelera 30 días.
 *
 * @param {Id} taskId
 * @returns {Promise<void>}
 */
export function deleteTask(taskId) {
  return request(`/tasks/${taskId}`, { method: "DELETE" });
}

/**
 * POST /tasks/{task_id}/restore — RF-30. Cualquier miembro de la lista.
 *
 * @param {Id} taskId
 * @returns {Promise<Task>}
 */
export function restoreTask(taskId) {
  return request(`/tasks/${taskId}/restore`, { method: "POST" });
}

/**
 * GET /me/tasks — mis tareas en todas mis listas: todas, creadas por mí o
 * asignadas a mí (las de mis listas personales cuentan como mías).
 *
 * @param {MyTasksScope} [scope]
 * @returns {Promise<MyTask[]>}
 */
export function getMyTasks(scope = "all") {
  return request(`/me/tasks?scope=${scope}`);
}
