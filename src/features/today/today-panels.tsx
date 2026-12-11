import Link from "next/link";
import { Panel } from "@/components/ui/panel";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/dates";
import type { MyTask, TaskStatus } from "@/types/api";
import { dayProgress } from "./today-model";

type DaySummaryProps = { overdue: number; forToday: number; doneToday: number; planned: number };

/** Resumen del día, a la derecha en pantallas anchas y arriba en las estrechas. */
export function DaySummary({ overdue, forToday, doneToday, planned }: DaySummaryProps) {
  const percent = dayProgress(doneToday, planned);
  return (
    <Panel title="Tu día">
      <dl className="grid grid-cols-3 gap-2 text-center">
        <Figure label="Para hoy" value={forToday} />
        <Figure label="Vencidas" value={overdue} danger={overdue > 0} />
        <Figure label="Hechas hoy" value={doneToday} />
      </dl>
      <div className="mt-4">
        <div className="flex justify-between text-xs text-muted">
          <span>Progreso de hoy</span>
          <span>{planned === 0 ? "Sin tareas para hoy" : `${doneToday} de ${planned}`}</span>
        </div>
        <div
          role="progressbar"
          aria-label="Tareas de hoy completadas"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="mt-1.5 h-2 overflow-hidden rounded-full bg-line"
        >
          <div className="h-full rounded-full bg-success transition-[width]" style={{ width: `${percent}%` }} />
        </div>
      </div>
      <p className="mt-4 text-xs leading-normal text-muted">
        Desde cualquier pantalla, pulsa <kbd className="rounded border border-line px-1 font-semibold">Ctrl</kbd>{" "}
        <kbd className="rounded border border-line px-1 font-semibold">K</kbd> para buscar o crear una tarea escribiendo.
      </p>
    </Panel>
  );
}

function Figure({ label, value, danger }: { label: string; value: number; danger?: boolean }) {
  return (
    <div className="rounded-xl bg-panel-2 p-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={cn("mt-1 text-2xl font-bold", danger && "text-danger-text")}>{value}</dd>
    </div>
  );
}

type SectionProps = {
  title: string;
  tasks: MyTask[];
  tone?: "danger";
  onStatus: (task: MyTask, status: TaskStatus) => void;
};

/** Una sección de «Hoy» (Vencidas, Para hoy, En curso, Completadas hoy). Sin tareas no se muestra. */
export function TodaySection({ title, tasks, tone, onStatus }: SectionProps) {
  if (tasks.length === 0) return null;
  return (
    <Panel title={title} actions={<span className="text-sm text-muted">{tasks.length}</span>}>
      <ul className="flex flex-col">
        {tasks.map((task) => (
          <TodayRow key={task.id} task={task} tone={tone} onStatus={onStatus} />
        ))}
      </ul>
    </Panel>
  );
}

function TodayRow({ task, tone, onStatus }: { task: MyTask; tone?: "danger"; onStatus: SectionProps["onStatus"] }) {
  const done = task.status === "done";
  return (
    <li className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0">
      <button
        type="button"
        id={`today-${task.id}`}
        onClick={() => onStatus(task, done ? "todo" : "done")}
        aria-label={done ? `Marcar «${task.title}» como pendiente` : `Completar «${task.title}»`}
        className={cn(
          "grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full border-2 text-xs font-bold transition-colors",
          done ? "border-success bg-success text-canvas" : "border-line hover:border-success",
        )}
      >
        <span aria-hidden="true">{done ? "✓" : ""}</span>
      </button>
      <div className="min-w-0 flex-1">
        <Link
          href={`/lists/${task.list_id}/tasks/${task.id}`}
          className={cn("block truncate text-sm font-semibold hover:underline", done && "text-muted line-through")}
        >
          {task.title}
        </Link>
        <small className="block truncate text-xs text-muted">
          {task.list_name}
          {task.status === "in_progress" && " · En progreso"}
        </small>
      </div>
      {task.due_date && !done && (
        <span className={cn("shrink-0 text-xs font-semibold", tone === "danger" ? "text-danger-text" : "text-muted")}>
          {formatShortDate(task.due_date)}
        </span>
      )}
    </li>
  );
}

/** Mensaje cuando no queda nada pendiente: felicita o sugiere mirar el Inicio. */
export function NothingToday({ doneSomething }: { doneSomething: boolean }) {
  return (
    <p className="rounded-panel border border-dashed border-line p-6 text-center text-sm text-muted">
      {doneSomething ? (
        "Has terminado todo lo de hoy. ¡Buen trabajo!"
      ) : (
        <>
          Nada pendiente para hoy. Añade algo arriba o revisa las próximas en{" "}
          <Link href="/" className="text-accent-text underline underline-offset-2 hover:decoration-2">
            Inicio
          </Link>
          .
        </>
      )}
    </p>
  );
}
