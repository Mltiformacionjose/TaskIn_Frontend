"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { Pill } from "@/components/ui/pill";
import { Segmented } from "@/components/ui/segmented";
import { useSession } from "@/features/auth/session-provider";
import { ExportCalendarButton } from "@/features/tasks/export-calendar-button";
import { LIST_TYPE_LABEL, plural } from "@/features/lists/list-summary";
import { TASK_STATUS } from "@/features/tasks/status";
import { TaskViews, VIEW_OPTIONS, type TaskView } from "@/features/tasks/task-views";
import { useLoad } from "@/hooks/use-load";
import { WelcomeChecklist } from "./welcome-checklist";
import { formatShortDate } from "@/lib/dates";
import { getSettings } from "@/services/auth";
import { getDashboard } from "@/services/dashboard";
import { getLists } from "@/services/lists";
import { getMyTasks } from "@/services/tasks";
import type { Dashboard, DashboardTask, ListSummary, MyTasksScope, StatusCounts } from "@/types/api";

type Data = { dashboard: Dashboard; lists: ListSummary[]; dueSoonDays: number };

function StatCard({ label, value, hint, tone }: { label: string; value: number; hint: string; tone?: "danger" }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-4 sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className={tone === "danger" && value > 0 ? "mt-2 text-2xl sm:text-3xl font-bold text-danger-text" : "mt-2 text-2xl sm:text-3xl font-bold"}>
        {value}
      </p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}

function TaskRows({ tasks, empty, overdue }: { tasks: DashboardTask[]; empty: string; overdue?: boolean }) {
  if (tasks.length === 0) return <p className="text-sm text-muted">{empty}</p>;
  return (
    <ul className="flex flex-col">
      {tasks.map((task) => (
        <li key={task.id} className="flex items-center gap-[13px] border-b border-line py-3 last:border-b-0">
          <span
            className={
              overdue
                ? "w-[58px] shrink-0 rounded-lg bg-danger-soft py-1.5 text-center text-xs font-bold text-danger-text uppercase"
                : "w-[58px] shrink-0 rounded-lg bg-panel-2 py-1.5 text-center text-xs font-bold text-accent-text uppercase"
            }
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

function Summary({ label, counts }: { label: string; counts: StatusCounts }) {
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

/**
 * Panel «Mis tareas» de WF-001: tareas de todas mis listas, todas, creadas
 * por mí o asignadas a mí (GET /me/tasks), en vista Lista, Calendario o Kanban.
 */
function MyTasksPanel({ onChanged }: { onChanged: () => void }) {
  const [scope, setScope] = useState<MyTasksScope>("all");
  const [view, setView] = useState<TaskView>("list");
  const [error, setError] = useState<string | null>(null);
  const { load, reload } = useLoad(() => getMyTasks(scope), scope);

  return (
    <Panel
      title="Mis tareas"
      description="Consulta lo que has creado y lo que tienes asignado."
      actions={
        <ExportCalendarButton
          calendarName="TaskIn · Mis tareas"
          filename="taskin-mis-tareas.ics"
          loadTasks={() => getMyTasks(scope)}
        />
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Vista de mis tareas" value={view} onChange={setView} options={VIEW_OPTIONS} />
        <Segmented
          label="Qué tareas mostrar"
          value={scope}
          onChange={setScope}
          options={[
            { value: "all", label: "Todas" },
            { value: "created", label: "Creadas por mí" },
            { value: "assigned", label: "Asignadas a mí" },
          ]}
        />
      </div>
      {error && <Alert>{error}</Alert>}
      <LoadState load={load} loading="Cargando tareas…" onRetry={reload}>
        {(tasks) =>
          tasks.length === 0 && view !== "calendar" ? (
            <p className="rounded-panel border border-dashed border-line p-6 text-center text-sm text-muted">
              No hay tareas en esta selección.
            </p>
          ) : (
            <TaskViews
              view={view}
              tasks={tasks}
              showList
              onChanged={(e) => {
                setError(e ?? null);
                reload();
                onChanged();
              }}
            />
          )
        }
      </LoadState>
    </Panel>
  );
}

/**
 * WF-001 Dashboard (RF-26, RF-37, RF-38): totales de mis tareas (asignadas a
 * mí y las de mis listas personales), próximas (según la antelación de
 * Ajustes, 2 días por defecto; RF-27) y vencidas, y el
 * resumen de creadas y asignadas. Sin periodo (P-10).
 */
export function DashboardScreen() {
  const { user } = useSession();
  const { load, reload } = useLoad<Data>(() =>
    Promise.all([getDashboard(), getLists(), getSettings()]).then(([dashboard, lists, settings]) => ({
      dashboard,
      lists,
      dueSoonDays: settings.due_soon_days,
    })),
  );

  const defaultList = load.status === "ready" ? load.data.lists.find((l) => l.is_default) : undefined;

  return (
    <>
      <PageHeader
        eyebrow="Espacio personal"
        title={`Hola, ${user.username}`}
        description="Este es el resumen de tus tareas."
        actions={
          defaultList && <ButtonLink href={`/lists/${defaultList.id}/tasks/new`}><span aria-hidden="true">＋</span> Crear tarea</ButtonLink>
        }
      />
      <div className="flex flex-col gap-5">
        {load.status === "ready" && <WelcomeChecklist lists={load.data.lists} />}
        <LoadState load={load} loading="Cargando resumen…" onRetry={reload}>
          {({ dashboard }) => (
            <>
            {/* D-21: los totales cuentan lo que es mío (asignado o de mis listas personales), no lo que creé para otros. */}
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
            </>
          )}
        </LoadState>

        {/* Fuera del bloque anterior: «Mis tareas» se pide a la vez que el resumen, no después (paso 3). */}
        <MyTasksPanel onChanged={reload} />

        {load.status === "ready" && (
          <DashboardPanels dashboard={load.data.dashboard} lists={load.data.lists} dueSoonDays={load.data.dueSoonDays} />
        )}
      </div>
    </>
  );
}

/** Próximas, vencidas, creadas y asignadas, y mis listas (WF-001). */
function DashboardPanels({ dashboard, lists, dueSoonDays }: Data) {
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 @2xl:grid-cols-2">
        <Panel
          title="Próximas tareas"
          description={`Vencen hoy o ${dueSoonDays === 1 ? "mañana" : `en los próximos ${dueSoonDays} días`}. Cámbialo en Ajustes.`}
        >
          <TaskRows tasks={dashboard.upcoming} empty="No tienes tareas que venzan en los próximos días." />
        </Panel>
        <Panel title="Vencidas" description="Con fecha anterior a hoy y sin terminar.">
          <TaskRows tasks={dashboard.overdue} empty="No tienes tareas vencidas." overdue />
        </Panel>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 @2xl:grid-cols-2">
        <Panel title="Creadas y asignadas" description="Mis tareas incluyen las de tus listas personales.">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted">
              <tr className="border-b border-line">
                <th scope="col" className="pb-2 text-left font-normal">
                  Tareas
                </th>
                <th scope="col" className="pb-2 text-right font-normal">
                  Total
                </th>
                <th scope="col" className="pb-2 text-right font-normal">
                  Pendientes
                </th>
                <th scope="col" className="pb-2 text-right font-normal">
                  Hechas
                </th>
              </tr>
            </thead>
            <tbody>
              <Summary label="Mis tareas" counts={dashboard.assigned} />
              <Summary label="Creadas por mí" counts={dashboard.created} />
            </tbody>
          </table>
        </Panel>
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
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] bg-panel-2 text-accent-text"
                >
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
      </div>
    </>
  );
}
