"use client";

import { useEffect, useState } from "react";
import type { TaskView } from "@/features/tasks/task-views";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLoad } from "@/hooks/use-load";
import { announce } from "@/lib/announce";
import { getList, getMembers } from "@/services/lists";
import { getTasks } from "@/services/tasks";
import type { ListMember, Task, TaskList } from "@/types/api";
import { plural } from "../list-summary";
import { filterByAssignee, type AssigneeFilter, type StatusFilter } from "./list-detail-model";

export type ListDetailData = { list: TaskList; members: ListMember[]; all: Task[] };

/**
 * Datos y estado del detalle de lista: la lista, sus miembros y todas sus tareas; las tareas
 * filtradas por estado (en la API) y por responsable (en el navegador); la vista elegida; y el
 * anuncio para lectores de pantalla de cuántas tareas quedan al filtrar (WCAG 4.1.3).
 */
export function useListDetail(listId: number) {
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [assignee, setAssignee] = useState<AssigneeFilter>("all");
  const [view, setView] = useState<TaskView>("list");
  const [touched, setTouched] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  // Cambia con cada modificación para recargar el historial (RF-31).
  const [version, setVersion] = useState(0);

  const main = useLoad<ListDetailData>(
    () =>
      Promise.all([getList(listId), getMembers(listId), getTasks(listId)]).then(([list, members, all]) => ({ list, members, all })),
    listId,
  );
  // Con «Todas» no hace falta otra petición: se usan las tareas ya cargadas (null = «usa esas»).
  const filtered = useLoad<Task[] | null>(
    () => (filter === "all" ? Promise.resolve(null) : getTasks(listId, filter)),
    `${listId}/${filter}`,
  );

  /** Las tareas que se ven: las filtradas por estado (o todas) y luego por responsable. */
  const visibleTasks = (byStatus: Task[] | null, all: Task[]) => filterByAssignee(byStatus ?? all, assignee);

  useDocumentTitle(main.load.status === "ready" ? main.load.data.list.name : null);

  const filtering = filter !== "all" || assignee !== "all";
  const count =
    main.load.status === "ready" && filtered.load.status === "ready"
      ? visibleTasks(filtered.load.data, main.load.data.all).length
      : null;
  useEffect(() => {
    if (touched && count !== null) announce(plural(count, "tarea") + (filtering ? " con estos filtros." : " en total."));
  }, [touched, count, filtering, filter, assignee]);

  const refresh = (error?: string) => {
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
    changeFilter: (value: StatusFilter) => {
      setTouched(true);
      setFilter(value);
    },
    assignee,
    changeAssignee: (value: AssigneeFilter) => {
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
