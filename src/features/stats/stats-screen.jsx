"use client";

import { PageHeader } from "@/components/layout/page-header";
import { LoadState } from "@/components/ui/load-state";
import { useSession } from "@/features/auth/session-provider";
import { StatsFilters } from "./stats-filters";
import { StatsReport } from "./stats-report";
import { useStats } from "./use-stats";

/**
 * RF-39 y RF-40: estadísticas con periodo, lista y alcance. Los datos los calcula la API
 * (GET /dashboard/stats). Esta pantalla solo compone: filtros y datos en `useStats`, reglas en
 * `stats-model.js`, gráficos en `charts/` y repartos en `breakdowns.jsx`.
 */
export function StatsScreen() {
  const { user } = useSession();
  const { filters, lists, stats } = useStats();
  return (
    <>
      <PageHeader
        eyebrow="Inicio"
        title="Estadísticas"
        description="Cómo evolucionan tus tareas: lo que creas, lo que completas y si llegas a tiempo."
      />
      <StatsFilters filters={filters} lists={lists} />
      {stats.load.status === "ready" ? (
        <StatsReport data={stats.load.data} currentUserId={user.id} />
      ) : (
        <LoadState load={stats.load} loading="Calculando estadísticas…" onRetry={stats.reload} />
      )}
    </>
  );
}
