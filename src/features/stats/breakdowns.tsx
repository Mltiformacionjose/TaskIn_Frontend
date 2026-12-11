import type { ReactNode } from "react";
import { STATUS_ORDER, TASK_STATUS } from "@/features/tasks/status";
import type { ContributorStats, Stats } from "@/types/api";
import { ACTIONS_COLOR, COMPLETED_COLOR, STATUS_COLOR } from "./stats-model";

const EMPTY = "No hay tareas con estos filtros.";

/** Fila con un nombre, su cifra a la derecha y una barra proporcional debajo. */
function BarRow({ name, detail, children }: { name: ReactNode; detail: ReactNode; children: ReactNode }) {
  return (
    <li>
      <div className="mb-1 flex justify-between gap-3 text-sm">
        <span className="min-w-0 truncate font-semibold">{name}</span>
        <span className="shrink-0 text-muted">{detail}</span>
      </div>
      <div className="h-2.5 rounded-full bg-chip" aria-hidden="true">
        {children}
      </div>
    </li>
  );
}

/** RF-40: quién ha hecho más en tus listas durante el periodo. */
export function Contributors({ people, currentUserId }: { people: ContributorStats[]; currentUserId: number }) {
  if (people.length === 0) return <p className="text-sm text-muted">Nadie ha hecho cambios en el periodo.</p>;
  const max = Math.max(...people.map((p) => p.actions));
  return (
    <ul className="flex flex-col gap-3">
      {people.map((p) => (
        <BarRow
          key={p.user_id ?? "eliminado"}
          name={
            <>
              {p.username ?? "Usuario eliminado"}
              {p.user_id === currentUserId && <span className="font-normal text-muted"> (tú)</span>}
            </>
          }
          detail={`${p.actions} ${p.actions === 1 ? "acción" : "acciones"} · ${p.completed} ${p.completed === 1 ? "completada" : "completadas"}`}
        >
          <div className="h-full rounded-full" style={{ width: `${(p.actions / max) * 100}%`, background: ACTIONS_COLOR }} />
        </BarRow>
      ))}
    </ul>
  );
}

/** Reparto de las tareas actuales por estado: una barra y su leyenda con las cifras. */
export function StatusBar({ stats }: { stats: Stats }) {
  const total = stats.status.total;
  if (total === 0) return <p className="text-sm text-muted">{EMPTY}</p>;
  return (
    <>
      <div className="mb-3 flex h-3 overflow-hidden rounded-full bg-chip" aria-hidden="true">
        {STATUS_ORDER.map((s) => (
          <span key={s} style={{ width: `${(stats.status[s] / total) * 100}%`, background: STATUS_COLOR[s] }} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {STATUS_ORDER.map((s) => (
          <li key={s} className="flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: STATUS_COLOR[s] }} />
            {TASK_STATUS[s].label}: <strong>{stats.status[s]}</strong>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Tareas hechas sobre el total de cada lista. */
export function ByList({ stats }: { stats: Stats }) {
  if (stats.by_list.length === 0) return <p className="text-sm text-muted">{EMPTY}</p>;
  const max = Math.max(...stats.by_list.map((l) => l.total));
  return (
    <ul className="flex flex-col gap-3">
      {stats.by_list.map((l) => (
        <BarRow key={l.list_id} name={l.list_name} detail={`${l.done} de ${l.total} hechas`}>
          <div className="flex h-full overflow-hidden rounded-full" style={{ width: `${(l.total / max) * 100}%` }}>
            <span style={{ width: `${(l.done / l.total) * 100}%`, background: COMPLETED_COLOR }} />
            <span className="flex-1" style={{ background: "var(--accent-border)" }} />
          </div>
        </BarRow>
      ))}
    </ul>
  );
}
