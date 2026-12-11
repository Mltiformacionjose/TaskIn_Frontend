"use client";

import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLoad } from "@/hooks/use-load";
import { ApiError } from "@/services/errors";
import { getActivity, getList, getMembers } from "@/services/lists";
import { getTask } from "@/services/tasks";
/** @import { Activity, ListMember, Task, TaskList } from "@/types/api" */

/**
 * @typedef {Object} EditTaskData
 * @property {TaskList} list
 * @property {ListMember[]} members
 * @property {Task} task
 * @property {Activity[]} history
 */

/**
 * @param {number} listId
 * @param {number} taskId
 * @returns {Promise<EditTaskData>}
 */
async function loadEditTask(listId, taskId) {
  const [list, members, task, history] = await Promise.all([
    getList(listId),
    getMembers(listId),
    getTask(taskId),
    getActivity(listId, { taskId, limit: 50 }),
  ]);
  // La dirección mezcla una lista y una tarea de otra lista: se trata como inexistente.
  if (task.list_id !== list.id) throw new ApiError(404, "not_found", "La tarea no existe o no tienes acceso a ella.");
  return { list, members, task, history };
}

/**
 * La lista, sus miembros, la tarea y su historial. El título de la pestaña es el de la tarea.
 *
 * @param {number} listId
 * @param {number} taskId
 */
export function useEditTask(listId, taskId) {
  const { load, reload } = useLoad(() => loadEditTask(listId, taskId), `${listId}/${taskId}`);
  useDocumentTitle(load.status === "ready" ? load.data.task.title : null);
  return { load, reload };
}

/**
 * «Ti», el nombre de quien la creó, o por qué ya no aparece.
 *
 * @param {Task} task
 * @param {ListMember[]} members
 * @param {number} currentUserId
 * @returns {string}
 */
export function creatorName(task, members, currentUserId) {
  const creator = members.find((m) => m.user_id === task.creator_id);
  if (creator) return creator.user_id === currentUserId ? "Ti" : creator.username;
  return task.creator_id === null ? "Usuario eliminado" : "Una persona que ya no participa";
}
