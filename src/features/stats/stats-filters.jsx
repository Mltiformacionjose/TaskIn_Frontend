"use client";

import { FilterSelect } from "@/components/ui/filter-select";
import { Panel } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
/** @import { ListSummary } from "@/types/api" */
import { PERIODS, SCOPES } from "./stats-model";
/** @import { StatsFiltersState } from "./use-stats" */
import styles from "./stats-filters.module.css";

/**
 * Periodo (o fechas a mano), alcance y lista de las estadísticas.
 *
 * @param {{ filters: StatsFiltersState; lists: ListSummary[] }} props
 */
export function StatsFilters({ filters, lists }) {
  const { period, setPeriod, custom, setCustom, scope, setScope, listId, setListId } = filters;
  return (
    <Panel className={styles.panel}>
      <div className={styles.filters}>
        <div className={styles.row}>
          <Segmented label="Periodo" value={period} onChange={setPeriod} options={PERIODS} />
          {period === "custom" && (
            <div className={styles.dates}>
              <label className={styles.dateLabel}>
                Desde
                <input
                  type="date"
                  value={custom.start}
                  max={custom.end}
                  onChange={(e) => e.target.value && setCustom((c) => ({ ...c, start: e.target.value }))}
                  className={styles.dateInput}
                />
              </label>
              <label className={styles.dateLabel}>
                Hasta
                <input
                  type="date"
                  value={custom.end}
                  min={custom.start}
                  onChange={(e) => e.target.value && setCustom((c) => ({ ...c, end: e.target.value }))}
                  className={styles.dateInput}
                />
              </label>
            </div>
          )}
        </div>
        <div className={styles.row}>
          <Segmented label="Alcance" value={scope} onChange={setScope} options={SCOPES} />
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
