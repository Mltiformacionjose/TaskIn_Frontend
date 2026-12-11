"use client";

import { useState } from "react";
import { useLoad } from "@/hooks/use-load";
import { todayIso } from "@/lib/dates";
import { getStats } from "@/services/dashboard";
import { getLists } from "@/services/lists";
import type { MyTasksScope } from "@/types/api";
import { periodRange, weeksAgo, type DateRange, type Period } from "./stats-model";

/** Filtros de Estadísticas (periodo, fechas, alcance y lista) y los datos que piden a la API. */
export function useStats() {
  const [period, setPeriod] = useState<Period>("8");
  const [custom, setCustom] = useState<DateRange>({ start: weeksAgo(8), end: todayIso() });
  const [scope, setScope] = useState<MyTasksScope>("all");
  const [listId, setListId] = useState<string>("");

  const range = periodRange(period, custom);
  const query = { scope, list_id: listId ? Number(listId) : undefined, start: range.start, end: range.end };
  const lists = useLoad(getLists);
  const stats = useLoad(() => getStats(query), JSON.stringify(query));

  return {
    filters: { period, setPeriod, custom, setCustom, scope, setScope, listId, setListId },
    lists: lists.load.status === "ready" ? lists.load.data : [],
    stats,
  };
}

export type StatsFiltersState = ReturnType<typeof useStats>["filters"];
