import Link from "next/link";
import { Panel } from "@/components/ui/panel";
import { Pill } from "@/components/ui/pill";
import { StatCard } from "@/components/ui/stat-card";
import { LIST_TYPE_LABEL, plural } from "@/features/lists/list-summary";
import { TASK_STATUS } from "@/features/tasks/status";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/dates";
/** @import { Dashboard, DashboardTask, ListSummary, StatusCounts } from "@/types/api" */
import styles from "./dashboard-panels.module.css";

/**
 * D-21: los totales cuentan lo que es mío (asignado o de mis listas personales), no lo que creé para otros.
 *
 * @param {{ dashboard: Dashboard }} props
 */
export function DashboardTotals({ dashboard }) {
  return (
    <section aria-label="Totales de mis tareas" aria-describedby="totals-scope">
      <div className={styles.totals}>
        <StatCard label="Por hacer" value={dashboard.assigned.todo} hint="Pendientes, asignadas a ti" />
        <StatCard label="En progreso" value={dashboard.assigned.in_progress} hint="En curso, asignadas a ti" />
        <StatCard label="Hechas" value={dashboard.assigned.done} hint="Completadas, asignadas a ti" />
        <StatCard label="Vencidas" value={dashboard.overdue.length} hint="Asignadas a ti, sin terminar" tone="danger" />
      </div>
      <p id="totals-scope" className={styles.totalsHint}>
        Cuentan las tareas asignadas a ti y las de tus listas personales. Las que creaste para otras personas
        aparecen en «Mis tareas» con el filtro «Creadas por mí».
      </p>
    </section>
  );
}

/**
 * «Hoy», «mañana» o «en los próximos N días», según la antelación de Ajustes (RF-27).
 *
 * @param {number} days
 * @returns {string}
 */
export function dueSoonText(days) {
  return days === 1 ? "mañana" : `en los próximos ${days} días`;
}

/**
 * @typedef {Object} PanelsProps
 * @property {Dashboard} dashboard
 * @property {ListSummary[]} lists
 * @property {number} dueSoonDays
 */

/**
 * Próximas, vencidas, creadas y asignadas, y mis listas (WF-001).
 *
 * @param {PanelsProps} props
 */
export function DashboardPanels({ dashboard, lists, dueSoonDays }) {
  return (
    <>
      <div className={styles.columns}>
        <Panel title="Próximas tareas" description={`Vencen hoy o ${dueSoonText(dueSoonDays)}. Cámbialo en Ajustes.`}>
          <TaskRows tasks={dashboard.upcoming} empty="No tienes tareas que venzan en los próximos días." />
        </Panel>
        <Panel title="Vencidas" description="Con fecha anterior a hoy y sin terminar.">
          <TaskRows tasks={dashboard.overdue} empty="No tienes tareas vencidas." overdue />
        </Panel>
      </div>
      <div className={styles.columns}>
        <Panel title="Creadas y asignadas" description="Mis tareas incluyen las de tus listas personales.">
          <SummaryTable assigned={dashboard.assigned} created={dashboard.created} />
        </Panel>
        <MyListsPanel lists={lists} />
      </div>
    </>
  );
}

/** @param {{ tasks: DashboardTask[]; empty: string; overdue?: boolean }} props */
function TaskRows({ tasks, empty, overdue }) {
  if (tasks.length === 0) return <p className={styles.empty}>{empty}</p>;
  return (
    <ul className={styles.list}>
      {tasks.map((task) => (
        <li key={task.id} className={styles.row}>
          <span
            className={cn(
              styles.due,
              overdue ? styles.overdue : styles.upcoming,
            )}
          >
            {formatShortDate(task.due_date)}
          </span>
          <div className={styles.rowText}>
            <Link href={`/lists/${task.list_id}/tasks/${task.id}`} className={styles.taskLink}>
              {task.title}
            </Link>
            <small className={styles.taskMeta}>{task.list_name}</small>
          </div>
          <Pill tone={TASK_STATUS[task.status].tone}>{TASK_STATUS[task.status].label}</Pill>
        </li>
      ))}
    </ul>
  );
}

/** @param {{ assigned: StatusCounts; created: StatusCounts }} props */
function SummaryTable({ assigned, created }) {
  return (
    <table className={styles.table}>
      <thead className={styles.caption}>
        <tr className={styles.headRow}>
          <th scope="col" className={styles.headLeft}>
            Tareas
          </th>
          {["Total", "Pendientes", "Hechas"].map((h) => (
            <th key={h} scope="col" className={styles.headRight}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <SummaryRow label="Mis tareas" counts={assigned} />
        <SummaryRow label="Creadas por mí" counts={created} />
      </tbody>
    </table>
  );
}

/** @param {{ label: string; counts: StatusCounts }} props */
function SummaryRow({ label, counts }) {
  return (
    <tr className={styles.bodyRow}>
      <th scope="row" className={styles.rowHeader}>
        {label}
      </th>
      <td className={styles.number}>{counts.total}</td>
      <td className={styles.number}>{counts.todo + counts.in_progress}</td>
      <td className={styles.number}>{counts.done}</td>
    </tr>
  );
}

/** @param {{ lists: ListSummary[] }} props */
function MyListsPanel({ lists }) {
  return (
    <Panel
      title="Mis listas"
      actions={
        <Link href="/lists" className={styles.allLink}>
          Ver todas <span aria-hidden="true">→</span>
        </Link>
      }
    >
      <ul className={styles.list}>
        {lists.slice(0, 4).map((list) => (
          <li key={list.id} className={styles.row}>
            <span aria-hidden="true" className={styles.listIcon}>
              ▤
            </span>
            <div className={styles.listText}>
              <Link href={`/lists/${list.id}`} className={styles.listLink}>
                {list.name}
              </Link>
              <small className={styles.caption}>
                {LIST_TYPE_LABEL[list.list_type]} · {plural(list.task_count, "tarea")}
              </small>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
