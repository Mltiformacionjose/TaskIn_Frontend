/** @import { ReactNode } from "react" */
import { STATUS_ORDER, TASK_STATUS } from "@/features/tasks/status";
/** @import { ContributorStats, Stats } from "@/types/api" */
import { ACTIONS_COLOR, COMPLETED_COLOR, STATUS_COLOR } from "./stats-model";
import styles from "./breakdowns.module.css";

const EMPTY = "No hay tareas con estos filtros.";

/**
 * Fila con un nombre, su cifra a la derecha y una barra proporcional debajo.
 *
 * @param {{ name: ReactNode; detail: ReactNode; children: ReactNode }} props
 */
function BarRow({ name, detail, children }) {
  return (
    <li>
      <div className={styles.barHeader}>
        <span className={styles.barLabel}>{name}</span>
        <span className={styles.barValue}>{detail}</span>
      </div>
      <div className={styles.barTrack} aria-hidden="true">
        {children}
      </div>
    </li>
  );
}

/**
 * RF-40: quién ha hecho más en tus listas durante el periodo.
 *
 * @param {{ people: ContributorStats[]; currentUserId: number }} props
 */
export function Contributors({ people, currentUserId }) {
  if (people.length === 0) return <p className={styles.empty}>Nadie ha hecho cambios en el periodo.</p>;
  const max = Math.max(...people.map((p) => p.actions));
  return (
    <ul className={styles.list}>
      {people.map((p) => (
        <BarRow
          key={p.user_id ?? "eliminado"}
          name={
            <>
              {p.username ?? "Usuario eliminado"}
              {p.user_id === currentUserId && <span className={styles.role}> (tú)</span>}
            </>
          }
          detail={`${p.actions} ${p.actions === 1 ? "acción" : "acciones"} · ${p.completed} ${p.completed === 1 ? "completada" : "completadas"}`}
        >
          <div className={styles.bar} style={{ width: `${(p.actions / max) * 100}%`, background: ACTIONS_COLOR }} />
        </BarRow>
      ))}
    </ul>
  );
}

/**
 * Reparto de las tareas actuales por estado: una barra y su leyenda con las cifras.
 *
 * @param {{ stats: Stats }} props
 */
export function StatusBar({ stats }) {
  const total = stats.status.total;
  if (total === 0) return <p className={styles.empty}>{EMPTY}</p>;
  return (
    <>
      <div className={styles.statusBar} aria-hidden="true">
        {STATUS_ORDER.map((s) => (
          <span key={s} style={{ width: `${(stats.status[s] / total) * 100}%`, background: STATUS_COLOR[s] }} />
        ))}
      </div>
      <ul className={styles.legend}>
        {STATUS_ORDER.map((s) => (
          <li key={s} className={styles.legendItem}>
            <span aria-hidden="true" className={styles.swatch} style={{ background: STATUS_COLOR[s] }} />
            {TASK_STATUS[s].label}: <strong>{stats.status[s]}</strong>
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Tareas hechas sobre el total de cada lista.
 *
 * @param {{ stats: Stats }} props
 */
export function ByList({ stats }) {
  if (stats.by_list.length === 0) return <p className={styles.empty}>{EMPTY}</p>;
  const max = Math.max(...stats.by_list.map((l) => l.total));
  return (
    <ul className={styles.list}>
      {stats.by_list.map((l) => (
        <BarRow key={l.list_id} name={l.list_name} detail={`${l.done} de ${l.total} hechas`}>
          <div className={styles.stack} style={{ width: `${(l.total / max) * 100}%` }}>
            <span style={{ width: `${(l.done / l.total) * 100}%`, background: COMPLETED_COLOR }} />
            <span className={styles.rest} style={{ background: "var(--accent-border)" }} />
          </div>
        </BarRow>
      ))}
    </ul>
  );
}
