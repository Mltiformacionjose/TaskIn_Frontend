"use client";

import { useEffect, useState } from "react";
/** @import { TaskView } from "@/features/tasks/task-views" */
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLoad } from "@/hooks/use-load";
import { announce } from "@/lib/announce";
import { getList, getMembers } from "@/services/lists";
import { getTasks } from "@/services/tasks";
/** @import { ListMember, Task, TaskList } from "@/types/api" */
import { plural } from "../list-summary";
import { filterByAssignee } from "./list-detail-model";
/** @import { AssigneeFilter, StatusFilter } from "./list-detail-model" */

/**
 * @typedef {Object} ListDetailData
 * @property {TaskList} list
 * @property {ListMember[]} members
 * @property {Task[]} all
 */

/**
 * Datos y estado del detalle de lista: la lista, sus miembros y todas sus tareas; las tareas
 * filtradas por estado (en la API) y por responsable (en el navegador); la vista elegida; y el
 * anuncio para lectores de pantalla de cuántas tareas quedan al filtrar (WCAG 4.1.3).
 *
 * @param {number} listId
 */
export function useListDetail(listId) {
  const [filter, setFilter] = useState(/** @type {StatusFilter} */ ("all"));
  const [assignee, setAssignee] = useState(/** @type {AssigneeFilter} */ ("all"));
  const [view, setView] = useState(/** @type {TaskView} */ ("list"));
  const [touched, setTouched] = useState(false);
  const [actionError, setActionError] = useState(/** @type {string | null} */ (null));
  // Cambia con cada modificación para recargar el historial (RF-31).
  const [version, setVersion] = useState(0);

  const main = useLoad(
    () =>
      Promise.all([getList(listId), getMembers(listId), getTasks(listId)]).then(([list, members, all]) => ({ list, members, all })),
    listId,
  );
  // Con «Todas» no hace falta otra petición: se usan las tareas ya cargadas (null = «usa esas»).
  const filtered = useLoad(
    () => (filter === "all" ? Promise.resolve(null) : getTasks(listId, filter)),
    `${listId}/${filter}`,
  );

  /**
   * Las tareas que se ven: las filtradas por estado (o todas) y luego por responsable.
   *
   * @param {Task[] | null} byStatus
   * @param {Task[]} all
   */
  const visibleTasks = (byStatus, all) => filterByAssignee(byStatus ?? all, assignee);

  useDocumentTitle(main.load.status === "ready" ? main.load.data.list.name : null);

  const filtering = filter !== "all" || assignee !== "all";
  const count =
    main.load.status === "ready" && filtered.load.status === "ready"
      ? visibleTasks(filtered.load.data, main.load.data.all).length
      : null;
  useEffect(() => {
    if (touched && count !== null) announce(plural(count, "tarea") + (filtering ? " con estos filtros." : " en total."));
  }, [touched, count, filtering, filter, assignee]);

  /** @param {string} [error] */
  const refresh = (error) => {
    setActionError(error ?? null);
    main.reload();
    filtered.reload();
    setVersion((v) => v + 1);
  };

  return {
    load: main.load,
    reload: main.reload,
    filtered,
    visibleTasks,
    filter,
    /** @param {StatusFilter} value */
    changeFilter: (value) => {
      setTouched(true);
      setFilter(value);
    },
    assignee,
    /** @param {AssigneeFilter} value */
    changeAssignee: (value) => {
      setTouched(true);
      setAssignee(value);
    },
    view,
    setView,
    actionError,
    version,
    refresh,
  };
}
