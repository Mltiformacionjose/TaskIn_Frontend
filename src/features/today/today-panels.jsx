import Link from "next/link";
import { Panel } from "@/components/ui/panel";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/dates";
/** @import { MyTask, TaskStatus } from "@/types/api" */
import { dayProgress } from "./today-model";
import shared from "@/styles/shared.module.css";
import styles from "./today-panels.module.css";

/**
 * @typedef {Object} DaySummaryProps
 * @property {number} overdue
 * @property {number} forToday
 * @property {number} doneToday
 * @property {number} planned
 */

/**
 * Resumen del día, a la derecha en pantallas anchas y arriba en las estrechas.
 *
 * @param {DaySummaryProps} props
 */
export function DaySummary({ overdue, forToday, doneToday, planned }) {
  const percent = dayProgress(doneToday, planned);
  return (
    <Panel title="Tu día">
      <dl className={styles.figures}>
        <Figure label="Para hoy" value={forToday} />
        <Figure label="Vencidas" value={overdue} danger={overdue > 0} />
        <Figure label="Hechas hoy" value={doneToday} />
      </dl>
      <div className={styles.progressBlock}>
        <div className={styles.progressLabel}>
          <span>Progreso de hoy</span>
          <span>{planned === 0 ? "Sin tareas para hoy" : `${doneToday} de ${planned}`}</span>
        </div>
        <div
          role="progressbar"
          aria-label="Tareas de hoy completadas"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className={styles.progress}
        >
          <div className={styles.progressBar} style={{ width: `${percent}%` }} />
        </div>
      </div>
      <p className={styles.tip}>
        Desde cualquier pantalla, pulsa <kbd className={styles.kbd}>Ctrl</kbd>{" "}
        <kbd className={styles.kbd}>K</kbd> para buscar o crear una tarea escribiendo.
      </p>
    </Panel>
  );
}

/** @param {{ label: string; value: number; danger?: boolean }} props */
function Figure({ label, value, danger }) {
  return (
    <div className={styles.figure}>
      <dt className={styles.figureLabel}>{label}</dt>
      <dd className={cn(styles.figureValue, danger && styles.danger)}>{value}</dd>
    </div>
  );
}

/**
 * @typedef {Object} SectionProps
 * @property {string} title
 * @property {MyTask[]} tasks
 * @property {"danger"} [tone]
 * @property {(task: MyTask, status: TaskStatus) => void} onStatus
 */

/**
 * Una sección de «Hoy» (Vencidas, Para hoy, En curso, Completadas hoy). Sin tareas no se muestra.
 *
 * @param {SectionProps} props
 */
export function TodaySection({ title, tasks, tone, onStatus }) {
  if (tasks.length === 0) return null;
  return (
    <Panel title={title} actions={<span className={styles.count}>{tasks.length}</span>}>
      <ul className={styles.list}>
        {tasks.map((task) => (
          <TodayRow key={task.id} task={task} tone={tone} onStatus={onStatus} />
        ))}
      </ul>
    </Panel>
  );
}

/** @param {{ task: MyTask; tone?: "danger"; onStatus: SectionProps["onStatus"] }} props */
function TodayRow({ task, tone, onStatus }) {
  const done = task.status === "done";
  return (
    <li className={styles.row}>
      <button
        type="button"
        id={`today-${task.id}`}
        onClick={() => onStatus(task, done ? "todo" : "done")}
        aria-label={done ? `Marcar «${task.title}» como pendiente` : `Completar «${task.title}»`}
        className={cn(
          styles.check,
          done ? styles.checkDone : styles.checkTodo,
        )}
      >
        <span aria-hidden="true">{done ? "✓" : ""}</span>
      </button>
      <div className={styles.rowText}>
        <Link
          href={`/lists/${task.list_id}/tasks/${task.id}`}
          className={cn(styles.taskLink, done && styles.taskDone)}
        >
          {task.title}
        </Link>
        <small className={styles.meta}>
          {task.list_name}
          {task.status === "in_progress" && " · En progreso"}
        </small>
      </div>
      {task.due_date && !done && (
        <span className={cn(styles.due, tone === "danger" ? styles.danger : styles.muted)}>
          {formatShortDate(task.due_date)}
        </span>
      )}
    </li>
  );
}

/**
 * Mensaje cuando no queda nada pendiente: felicita o sugiere mirar el Inicio.
 *
 * @param {{ doneSomething: boolean }} props
 */
export function NothingToday({ doneSomething }) {
  return (
    <p className={shared.empty}>
      {doneSomething ? (
        "Has terminado todo lo de hoy. ¡Buen trabajo!"
      ) : (
        <>
          Nada pendiente para hoy. Añade algo arriba o revisa las próximas en{" "}
          <Link href="/" className={shared.link}>
            Inicio
          </Link>
          .
        </>
      )}
    </p>
  );
}
