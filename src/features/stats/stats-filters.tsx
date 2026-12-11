"use client";

import { FilterSelect } from "@/components/ui/filter-select";
import { Panel } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import type { ListSummary } from "@/types/api";
import { PERIODS, SCOPES } from "./stats-model";
import type { StatsFiltersState } from "./use-stats";

const DATE_INPUT = "rounded-[9px] border border-line bg-panel-2 px-2.5 py-1.5 text-fg";

/** Periodo (o fechas a mano), alcance y lista de las estadísticas. */
export function StatsFilters({ filters, lists }: { filters: StatsFiltersState; lists: ListSummary[] }) {
  const { period, setPeriod, custom, setCustom, scope, setScope, listId, setListId } = filters;
  return (
    <Panel className="mb-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Periodo" value={period} onChange={setPeriod} options={PERIODS} className="flex-wrap" />
          {period === "custom" && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <label className="flex items-center gap-2">
                Desde
                <input
                  type="date"
                  value={custom.start}
                  max={custom.end}
                  onChange={(e) => e.target.value && setCustom((c) => ({ ...c, start: e.target.value }))}
                  className={DATE_INPUT}
                />
              </label>
              <label className="flex items-center gap-2">
                Hasta
                <input
                  type="date"
                  value={custom.end}
                  min={custom.start}
                  onChange={(e) => e.target.value && setCustom((c) => ({ ...c, end: e.target.value }))}
                  className={DATE_INPUT}
                />
              </label>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Alcance" value={scope} onChange={setScope} options={SCOPES} className="flex-wrap" />
          <FilterSelect aria-label="Lista" value={listId} onChange={(e) => setListId(e.target.value)}>
            <option value="">Todas las listas</option>
            {lists.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </FilterSelect>
        </div>
      </div>
    </Panel>
  );
}
