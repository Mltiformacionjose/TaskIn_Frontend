import Link from "next/link";
import { Panel } from "@/components/ui/panel";
import { Pill } from "@/components/ui/pill";
import { StatCard } from "@/components/ui/stat-card";
import { LIST_TYPE_LABEL, plural } from "@/features/lists/list-summary";
import { TASK_STATUS } from "@/features/tasks/status";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/dates";
import type { Dashboard, DashboardTask, ListSummary, StatusCounts } from "@/types/api";

/** D-21: los totales cuentan lo que es mío (asignado o de mis listas personales), no lo que creé para otros. */
export function DashboardTotals({ dashboard }: { dashboard: Dashboard }) {
  return (
    <section aria-label="Totales de mis tareas" aria-describedby="totals-scope">
      <div className="grid grid-cols-2 gap-3 sm:gap-[18px] @2xl:grid-cols-4">
        <StatCard label="Por hacer" value={dashboard.assigned.todo} hint="Pendientes, asignadas a ti" />
        <StatCard label="En progreso" value={dashboard.assigned.in_progress} hint="En curso, asignadas a ti" />
        <StatCard label="Hechas" value={dashboard.assigned.done} hint="Completadas, asignadas a ti" />
        <StatCard label="Vencidas" value={dashboard.overdue.length} hint="Asignadas a ti, sin terminar" tone="danger" />
      </div>
      <p id="totals-scope" className="mt-2.5 text-xs text-muted">
        Cuentan las tareas asignadas a ti y las de tus listas personales. Las que creaste para otras personas
        aparecen en «Mis tareas» con el filtro «Creadas por mí».
      </p>
    </section>
  );
}

/** «Hoy», «mañana» o «en los próximos N días», según la antelación de Ajustes (RF-27). */
export function dueSoonText(days: number): string {
  return days === 1 ? "mañana" : `en los próximos ${days} días`;
}

type PanelsProps = { dashboard: Dashboard; lists: ListSummary[]; dueSoonDays: number };

/** Próximas, vencidas, creadas y asignadas, y mis listas (WF-001). */
export function DashboardPanels({ dashboard, lists, dueSoonDays }: PanelsProps) {
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 @2xl:grid-cols-2">
        <Panel title="Próximas tareas" description={`Vencen hoy o ${dueSoonText(dueSoonDays)}. Cámbialo en Ajustes.`}>
          <TaskRows tasks={dashboard.upcoming} empty="No tienes tareas que venzan en los próximos días." />
        </Panel>
        <Panel title="Vencidas" description="Con fecha anterior a hoy y sin terminar.">
          <TaskRows tasks={dashboard.overdue} empty="No tienes tareas vencidas." overdue />
        </Panel>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 @2xl:grid-cols-2">
        <Panel title="Creadas y asignadas" description="Mis tareas incluyen las de tus listas personales.">
          <SummaryTable assigned={dashboard.assigned} created={dashboard.created} />
        </Panel>
        <MyListsPanel lists={lists} />
      </div>
    </>
  );
}

function TaskRows({ tasks, empty, overdue }: { tasks: DashboardTask[]; empty: string; overdue?: boolean }) {
  if (tasks.length === 0) return <p className="text-sm text-muted">{empty}</p>;
  return (
    <ul className="flex flex-col">
      {tasks.map((task) => (
        <li key={task.id} className="flex items-center gap-[13px] border-b border-line py-3 last:border-b-0">
          <span
            className={cn(
              "w-[58px] shrink-0 rounded-lg py-1.5 text-center text-xs font-bold uppercase",
              overdue ? "bg-danger-soft text-danger-text" : "bg-panel-2 text-accent-text",
            )}
          >
            {formatShortDate(task.due_date)}
          </span>
          <div className="min-w-0 flex-1">
            <Link href={`/lists/${task.list_id}/tasks/${task.id}`} className="line-clamp-2 text-sm font-semibold break-words hover:underline">
              {task.title}
            </Link>
            <small className="block truncate text-xs text-muted">{task.list_name}</small>
          </div>
          <Pill tone={TASK_STATUS[task.status].tone}>{TASK_STATUS[task.status].label}</Pill>
        </li>
      ))}
    </ul>
  );
}

function SummaryTable({ assigned, created }: { assigned: StatusCounts; created: StatusCounts }) {
  return (
    <table className="w-full text-sm">
      <thead className="text-xs text-muted">
        <tr className="border-b border-line">
          <th scope="col" className="pb-2 text-left font-normal">
            Tareas
          </th>
          {["Total", "Pendientes", "Hechas"].map((h) => (
            <th key={h} scope="col" className="pb-2 text-right font-normal">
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

function SummaryRow({ label, counts }: { label: string; counts: StatusCounts }) {
  return (
    <tr className="border-b border-line last:border-b-0">
      <th scope="row" className="py-2.5 text-left font-semibold">
        {label}
      </th>
      <td className="py-2.5 text-right">{counts.total}</td>
      <td className="py-2.5 text-right">{counts.todo + counts.in_progress}</td>
      <td className="py-2.5 text-right">{counts.done}</td>
    </tr>
  );
}

function MyListsPanel({ lists }: { lists: ListSummary[] }) {
  return (
    <Panel
      title="Mis listas"
      actions={
        <Link href="/lists" className="text-sm text-accent-text underline underline-offset-2 hover:decoration-2">
          Ver todas <span aria-hidden="true">→</span>
        </Link>
      }
    >
      <ul className="flex flex-col">
        {lists.slice(0, 4).map((list) => (
          <li key={list.id} className="flex items-center gap-[13px] border-b border-line py-3 last:border-b-0">
            <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] bg-panel-2 text-accent-text">
              ▤
            </span>
            <div className="min-w-0">
              <Link href={`/lists/${list.id}`} className="block truncate text-sm font-semibold hover:underline">
                {list.name}
              </Link>
              <small className="text-xs text-muted">
                {LIST_TYPE_LABEL[list.list_type]} · {plural(list.task_count, "tarea")}
              </small>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
