"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { useToast } from "@/components/ui/toast";
import { useSession } from "@/features/auth/session-provider";
import { useLoad } from "@/hooks/use-load";
import { announce, keepFocus } from "@/lib/announce";
import { celebrate } from "@/lib/celebrate";
import { notifyDataChanged } from "@/lib/data-events";
import { formatShortDate, todayIso } from "@/lib/dates";
import { parseQuickAdd } from "@/lib/quick-add";
import { errorMessage } from "@/services/errors";
import { getLists } from "@/services/lists";
import { createTask, getMyTasks, updateTask } from "@/services/tasks";
import type { ListSummary, MyTask, TaskStatus } from "@/types/api";

const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

function longToday(date = new Date()): string {
  return `${WEEKDAYS.at(date.getDay())}, ${date.getDate()} de ${MONTHS.at(date.getMonth())}`;
}

/** Fecha local (AAAA-MM-DD) de un instante, para saber si algo se completó hoy. */
function localDay(isoDateTime: string): string {
  const d = new Date(isoDateTime);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

type Data = { tasks: MyTask[]; lists: ListSummary[] };

/**
 * Vista «Hoy» (2026-12-01): mis tareas (asignadas a mí y las de mis listas personales, como el
 * Inicio) vencidas, para hoy y en curso, más lo completado hoy. Se completan con un clic (con
 * «Deshacer») y se añaden escribiendo, como en la paleta: sin fecha, la tarea es para hoy.
 */
export function TodayScreen() {
  const toast = useToast();
  const { load, reload } = useLoad<Data>(() =>
    Promise.all([getMyTasks("assigned"), getLists()]).then(([tasks, lists]) => ({ tasks, lists })),
  );

  const setStatus = async (task: MyTask, status: TaskStatus) => {
    keepFocus(`today-${task.id}`);
    try {
      await updateTask(task.id, { status });
      if (status !== "done") announce(`«${task.title}» vuelve a estar pendiente.`);
      if (status === "done") {
        celebrate();
        toast.show({
          message: `«${task.title}» completada.`,
          action: { label: "Deshacer", run: () => setStatus(task, task.status) },
        });
      }
      reload();
    } catch (error) {
      toast.show({ message: errorMessage(error) });
    }
  };

  return (
    <>
      <PageHeader eyebrow="Tu día" title="Hoy" description={`${longToday().replace(/^./, (c) => c.toUpperCase())}. Lo que toca hoy y lo que se ha retrasado.`} />
      <LoadState load={load} loading="Cargando tu día…" onRetry={reload}>
        {({ tasks, lists }) => {
          const today = todayIso();
          const pending = tasks.filter((t) => t.status !== "done");
          const overdue = pending.filter((t) => t.due_date !== null && t.due_date < today);
          const forToday = pending.filter((t) => t.due_date === today);
          const ongoing = pending.filter((t) => t.status === "in_progress" && (t.due_date === null || t.due_date > today));
          const doneToday = tasks.filter((t) => t.status === "done" && t.completed_at && localDay(t.completed_at) === today);
          const nothing = overdue.length + forToday.length + ongoing.length === 0;
          const planned = forToday.length + doneToday.length;
          return (
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 @4xl:grid-cols-[minmax(0,1fr)_300px]">
            <aside className="@4xl:order-2">
              <DaySummary overdue={overdue.length} forToday={forToday.length} doneToday={doneToday.length} planned={planned} />
            </aside>
            <div className="flex min-w-0 flex-col gap-5">
              <QuickAdd lists={lists} onCreated={reload} />
              {nothing && (
                <p className="rounded-panel border border-dashed border-line p-6 text-center text-sm text-muted">
                  {doneToday.length > 0
                    ? "Has terminado todo lo de hoy. ¡Buen trabajo!"
                    : "Nada pendiente para hoy. Añade algo arriba o revisa las próximas en "}
                  {doneToday.length === 0 && (
                    <Link href="/" className="text-accent-text underline underline-offset-2 hover:decoration-2">
                      Inicio
                    </Link>
                  )}
                  {doneToday.length === 0 && "."}
                </p>
              )}
              {overdue.length > 0 && <Section title="Vencidas" tasks={overdue} tone="danger" onStatus={setStatus} />}
              {forToday.length > 0 && <Section title="Para hoy" tasks={forToday} onStatus={setStatus} />}
              {ongoing.length > 0 && <Section title="En curso" tasks={ongoing} onStatus={setStatus} />}
              {doneToday.length > 0 && <Section title="Completadas hoy" tasks={doneToday} onStatus={setStatus} />}
            </div>
            </div>
          );
        }}
      </LoadState>
    </>
  );
}

/** Resumen del día, a la derecha en pantallas anchas y arriba en las estrechas. */
function DaySummary({ overdue, forToday, doneToday, planned }: { overdue: number; forToday: number; doneToday: number; planned: number }) {
  const percent = planned === 0 ? 0 : Math.round((doneToday / planned) * 100);
  return (
    <Panel title="Tu día">
      <dl className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-panel-2 p-3">
          <dt className="text-xs text-muted">Para hoy</dt>
          <dd className="mt-1 text-2xl font-bold">{forToday}</dd>
        </div>
        <div className="rounded-xl bg-panel-2 p-3">
          <dt className="text-xs text-muted">Vencidas</dt>
          <dd className={"mt-1 text-2xl font-bold " + (overdue > 0 ? "text-danger-text" : "")}>{overdue}</dd>
        </div>
        <div className="rounded-xl bg-panel-2 p-3">
          <dt className="text-xs text-muted">Hechas hoy</dt>
          <dd className="mt-1 text-2xl font-bold">{doneToday}</dd>
        </div>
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

function Section({
  title,
  tasks,
  tone,
  onStatus,
}: {
  title: string;
  tasks: MyTask[];
  tone?: "danger";
  onStatus: (task: MyTask, status: TaskStatus) => void;
}) {
  return (
    <Panel title={title} actions={<span className="text-sm text-muted">{tasks.length}</span>}>
      <ul className="flex flex-col">
        {tasks.map((task) => {
          const done = task.status === "done";
          return (
            <li key={task.id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0">
              <button
                type="button"
                id={`today-${task.id}`}
                onClick={() => onStatus(task, done ? "todo" : "done")}
                aria-label={done ? `Marcar «${task.title}» como pendiente` : `Completar «${task.title}»`}
                className={
                  "grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full border-2 text-xs font-bold transition-colors " +
                  (done ? "border-success bg-success text-canvas" : "border-line hover:border-success")
                }
              >
                <span aria-hidden="true">{done ? "✓" : ""}</span>
              </button>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/lists/${task.list_id}/tasks/${task.id}`}
                  className={"block truncate text-sm font-semibold hover:underline " + (done ? "text-muted line-through" : "")}
                >
                  {task.title}
                </Link>
                <small className="block truncate text-xs text-muted">
                  {task.list_name}
                  {task.status === "in_progress" && " · En progreso"}
                </small>
              </div>
              {task.due_date && !done && (
                <span className={"shrink-0 text-xs font-semibold " + (tone === "danger" ? "text-danger-text" : "text-muted")}>
                  {formatShortDate(task.due_date)}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/**
 * Añadir rápido escribiendo: «Llamar al dentista #Casa». Sin fecha escrita, es para hoy. En una lista
 * compartida se asigna a quien la crea, para que aparezca en «Hoy».
 */
function QuickAdd({ lists, onCreated }: { lists: ListSummary[]; onCreated: () => void }) {
  const toast = useToast();
  const { user } = useSession();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const now = new Date();
  const parsed = parseQuickAdd(text, lists, new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  const list = parsed.list ? lists.find((l) => l.id === parsed.list?.id) : undefined;
  const due = parsed.dueDate ?? todayIso();
  // En una lista compartida, la tarea se asigna a quien la crea: si no, no saldría en «Hoy».
  const shared = list?.list_type === "shared";

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!parsed.title) return;
    if (!list) {
      setError(`No hay una sola lista que empiece por «${parsed.unknownList}». Escribe más letras del nombre.`);
      return;
    }
    setPending(true);
    setError(null);
    try {
      await createTask(list.id, { title: parsed.title.slice(0, 150), description: null, due_date: due, assignee_ids: shared ? [user.id] : [] });
      setText("");
      notifyDataChanged();
      onCreated();
      toast.show({ message: `Tarea «${parsed.title}» añadida a «${list.name}».` });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-panel border border-line bg-panel p-4">
      <label htmlFor="today-quick-add" className="text-sm font-semibold">
        Añadir una tarea
      </label>
      <div className="mt-2 flex flex-wrap gap-2.5">
        <input
          id="today-quick-add"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Llamar al dentista #Casa"
          aria-describedby="today-quick-add-hint"
          maxLength={200}
          className="min-w-0 flex-1 basis-60 rounded-[9px] border border-line bg-panel-2 px-3.5 py-2.5 text-sm text-fg outline-none placeholder:text-muted focus-visible:border-accent"
        />
        <Button type="submit" disabled={pending || !parsed.title}>
          {pending ? "Añadiendo…" : "Añadir"}
        </Button>
      </div>
      <p id="today-quick-add-hint" className="mt-2 text-xs text-muted">
        {parsed.title
          ? `Se creará «${parsed.title}» para el ${formatShortDate(due)}${list ? ` en «${list.name}»` : ""}${shared ? ", asignada a ti" : ""}.`
          : "Sin fecha, la tarea es para hoy. Puedes escribir «mañana», «el viernes» o «15/12», y la lista con «#»."}
      </p>
      {error && <Alert>{error}</Alert>}
    </form>
  );
}
