/** @import { Activity, Id, ListCreateInput, ListMember, ListSummary, ListUpdateInput, TaskList, Trash } from "@/types/api" */
import { request } from "./http";

/**
 * GET /lists — RF-10. Listas propias y compartidas conmigo, incluida «Mis tareas», con su resumen.
 *
 * @returns {Promise<ListSummary[]>}
 */
export function getLists() {
  return request("/lists");
}

/**
 * POST /lists — RF-08 (personal), RF-09 (compartida).
 *
 * @param {ListCreateInput} input
 * @returns {Promise<TaskList>}
 */
export function createList(input) {
  return request("/lists", { method: "POST", body: input });
}

/**
 * GET /lists/{list_id} — RF-10. 404 si no existe o no es accesible.
 *
 * @param {Id} listId
 * @returns {Promise<TaskList>}
 */
export function getList(listId) {
  return request(`/lists/${listId}`);
}

/**
 * PATCH /lists/{list_id} — RF-16. Solo el propietario: nombre, descripción y pasar a compartida.
 *
 * @param {Id} listId
 * @param {ListUpdateInput} input
 * @returns {Promise<TaskList>}
 */
export function updateList(listId, input) {
  return request(`/lists/${listId}`, { method: "PATCH", body: input });
}

/**
 * POST /lists/{list_id}/leave — RF-13. El propietario debe transferirla antes (409).
 *
 * @param {Id} listId
 * @returns {Promise<void>}
 */
export function leaveList(listId) {
  return request(`/lists/${listId}/leave`, { method: "POST" });
}

/**
 * POST /lists/{list_id}/transfer — RF-15. Solo a un participante; el antiguo propietario sigue como participante.
 *
 * @param {Id} listId
 * @param {Id} userId
 * @returns {Promise<TaskList>}
 */
export function transferList(listId, userId) {
  return request(`/lists/${listId}/transfer`, { method: "POST", body: { user_id: userId } });
}

/**
 * DELETE /lists/{list_id} — RF-17, RF-18. Solo el propietario; va a la papelera 30 días. «Mis tareas» no se borra (409).
 *
 * @param {Id} listId
 * @returns {Promise<void>}
 */
export function deleteList(listId) {
  return request(`/lists/${listId}`, { method: "DELETE" });
}

/**
 * POST /lists/{list_id}/restore — RF-18. Solo su propietario; vuelve con todo.
 *
 * @param {Id} listId
 * @returns {Promise<TaskList>}
 */
export function restoreList(listId) {
  return request(`/lists/${listId}/restore`, { method: "POST" });
}

/**
 * GET /trash — RF-18, RF-30. Mis listas borradas y las tareas borradas de mis listas.
 *
 * @returns {Promise<Trash>}
 */
export function getTrash() {
  return request("/trash");
}

/**
 * GET /lists/{list_id}/members — RF-24. Propietario primero.
 *
 * @param {Id} listId
 * @returns {Promise<ListMember[]>}
 */
export function getMembers(listId) {
  return request(`/lists/${listId}/members`);
}

/**
 * GET /lists/{list_id}/activity — RF-31. Del más reciente al más antiguo; con `taskId`, solo esa tarea.
 *
 * @param {Id} listId
 * @param {{ taskId?: Id; limit?: number }} [options]
 * @returns {Promise<Activity[]>}
 */
export function getActivity(listId, options = {}) {
  const params = new URLSearchParams();
  if (options.taskId !== undefined) params.set("task_id", String(options.taskId));
  if (options.limit !== undefined) params.set("limit", String(options.limit));
  const qs = params.toString();
  return request(`/lists/${listId}/activity${qs ? `?${qs}` : ""}`);
}
