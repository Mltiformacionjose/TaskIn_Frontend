/** @import { ListMember, Task, TaskList, TaskStatus } from "@/types/api" */

/**
 * Filtro por estado: todas o uno. Lo aplica la API.
 *
 * @typedef {"all" | TaskStatus} StatusFilter
 */

/**
 * Filtro por responsable: todas, sin responsable o el id de un miembro. Se aplica en el navegador.
 *
 * @typedef {"all" | "none" | number} AssigneeFilter
 */

/**
 * @param {Task[]} tasks
 * @param {AssigneeFilter} assignee
 * @returns {Task[]}
 */
export function filterByAssignee(tasks, assignee) {
  if (assignee === "all") return tasks;
  return tasks.filter((t) => (assignee === "none" ? t.assignee_ids.length === 0 : t.assignee_ids.includes(assignee)));
}

/**
 * Lee el valor del desplegable de responsable («all», «none» o un id).
 *
 * @param {string} value
 * @returns {AssigneeFilter}
 */
export function parseAssignee(value) {
  return value === "all" || value === "none" ? value : Number(value);
}

/**
 * Porcentaje entero de `part` sobre `total`; 0 si no hay total.
 *
 * @param {number} part
 * @param {number} total
 * @returns {number}
 */
export function percentOf(part, total) {
  return total ? Math.round((part / total) * 100) : 0;
}

/**
 * «Tú», el nombre del propietario o «—» si no aparece entre los miembros.
 *
 * @param {ListMember[]} members
 * @param {number} currentUserId
 * @returns {string}
 */
export function ownerLabel(members, currentUserId) {
  const owner = members.find((m) => m.is_owner);
  if (!owner) return "—";
  return owner.user_id === currentUserId ? "Tú" : owner.username;
}

/**
 * Qué puede hacer cada cual en la lista, según su tipo.
 *
 * @param {TaskList} list
 * @returns {string}
 */
export function listRules(list) {
  if (list.list_type === "shared") {
    return "Solo el propietario gestiona participantes y puede transferir la lista. Cualquier participante puede crear, editar y eliminar tareas, y abandonar la lista.";
  }
  return list.is_default
    ? "«Mis tareas» es tu lista personal por defecto y no se puede eliminar."
    : "Lista personal: solo la ves tú y sus tareas no tienen responsables.";
}
