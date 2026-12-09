"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { Pill } from "@/components/ui/pill";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { useSession } from "@/features/auth/session-provider";
import { ExportCalendarButton } from "@/features/tasks/export-calendar-button";
import { STATUS_ORDER, TASK_STATUS } from "@/features/tasks/status";
import { TaskViews, VIEW_OPTIONS, type TaskView } from "@/features/tasks/task-views";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useLoad } from "@/hooks/use-load";
import { announce } from "@/lib/announce";
import { deleteList, getList, getMembers, leaveList, restoreList } from "@/services/lists";
import { getTasks } from "@/services/tasks";
import type { ListMember, Task, TaskList, TaskStatus } from "@/types/api";
import { ActivityPanel } from "./activity-panel";
import { EditListDialog } from "./edit-list-dialog";
import { LIST_TYPE_LABEL, plural } from "./list-summary";

type StatusFilter = "all" | TaskStatus;
/** Filtro por responsable: todas, sin responsable o el id de un miembro. */
type AssigneeFilter = "all" | "none" | number;
type Data = { list: TaskList; members: ListMember[]; all: Task[] };

const SELECT = "rounded-[9px] border border-line bg-panel-2 px-2.5 py-2 text-xs text-fg outline-none focus-visible:border-accent";

function initials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

function Stat({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-4 sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl sm:text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}

/**
 * WF-003 Detalle de lista (RF-21, RF-23, RF-24): resumen, tareas filtradas por
 * estado (en la API) y por responsable (en el navegador), ordenadas por fecha
 * (P-14) y vistas como Lista, Calendario (WF-011) o Kanban (WF-012);
 * participantes y datos de la lista. El propietario puede gestionar
 * participantes y eliminar la lista, que va a la papelera (RF-17, RF-18).
 */
export function ListDetailScreen({ listId }: { listId: number }) {
  const { user } = useSession();
  const router = useRouter();
  const toast = useToast();
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [assignee, setAssignee] = useState<AssigneeFilter>("all");
  const [view, setView] = useState<TaskView>("list");
  const [actionError, setActionError] = useState<string | null>(null);
  // Cambia con cada modificación para recargar el historial (RF-31).
  const [version, setVersion] = useState(0);

  const { load, reload } = useLoad<Data>(
    () =>
      Promise.all([getList(listId), getMembers(listId), getTasks(listId)]).then(([list, members, all]) => ({
        list,
        members,
        all,
      })),
    listId,
  );
  // El filtro lo aplica la API (GET /lists/{id}/tasks?status=…). Con «Todas» no hace falta otra
  // petición: se usan las tareas que ya se cargaron para el resumen (null = «usa esas»).
  const filtered = useLoad<Task[] | null>(
    () => (filter === "all" ? Promise.resolve(null) : getTasks(listId, filter)),
    `${listId}/${filter}`,
  );

  const visible = (tasks: Task[]) =>
    tasks.filter(
      (t) => assignee === "all" || (assignee === "none" ? t.assignee_ids.length === 0 : t.assignee_ids.includes(assignee)),
    );

  useDocumentTitle(load.status === "ready" ? load.data.list.name : null);

  // Al filtrar, los lectores de pantalla oyen cuántas tareas quedan (WCAG 4.1.3).
  const filtering = filter !== "all" || assignee !== "all";
  const [touched, setTouched] = useState(false);
  const count =
    load.status === "ready" && filtered.load.status === "ready" ? visible(filtered.load.data ?? load.data.all).length : null;
  useEffect(() => {
    if (touched && count !== null) announce(plural(count, "tarea") + (filtering ? " con estos filtros." : " en total."));
  }, [touched, count, filtering, filter, assignee]);

  const refresh = (error?: string) => {
    setActionError(error ?? null);
    reload();
    filtered.reload();
    setVersion((v) => v + 1);
  };

  return (
    <LoadState load={load} loading="Cargando lista…" onRetry={reload}>
      {({ list, members, all }) => {
        const isOwner = list.owner_id === user.id;
        const shared = list.list_type === "shared";
        const done = all.filter((t) => t.status === "done").length;
        const owner = members.find((m) => m.is_owner);
        return (
          <>
            <PageHeader
              eyebrow={
                <>
                  <Link href="/lists" className="hover:underline">
                    Mis listas
                  </Link>{" "}
                  / {list.list_type === "shared" ? "Compartidas" : "Personales"}
                </>
              }
              title={list.name}
              description={list.description ?? (list.is_default ? "Tus tareas que no pertenecen a otra lista." : undefined)}
              actions={
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge>{LIST_TYPE_LABEL[list.list_type]}</Badge>
                  {shared && isOwner && (
                    <ButtonLink href={`/lists/${list.id}/participants`} variant="secondary">
                      <span aria-hidden="true">＋</span> Invitar
                    </ButtonLink>
                  )}
                  {isOwner && <EditListDialog list={list} onSaved={() => refresh()} />}
                  {shared && !isOwner && (
                    <ConfirmButton
                      label="Abandonar lista"
                      title="¿Abandonar esta lista?"
                      confirmLabel="Abandonar lista"
                      pendingLabel="Saliendo…"
                      onConfirm={async () => {
                        await leaveList(list.id);
                        router.push("/lists");
                      }}
                    >
                      Dejarás de ver «{list.name}» y de ser responsable de sus tareas. Las tareas se quedan en la lista.
                      Para volver, el propietario tendrá que invitarte de nuevo.
                    </ConfirmButton>
                  )}
                  {isOwner && !list.is_default && (
                    <ConfirmButton
                      label="Eliminar lista"
                      title="¿Eliminar esta lista?"
                      confirmLabel="Eliminar lista"
                      pendingLabel="Eliminando…"
                      onConfirm={async () => {
                        await deleteList(list.id);
                        router.push("/lists");
                        // Mejora 7: deshacer sin pasar por la papelera (RF-18).
                        toast.show({
                          message: `Lista «${list.name}» enviada a la papelera.`,
                          action: {
                            label: "Deshacer",
                            run: async () => {
                              await restoreList(list.id);
                              router.push(`/lists/${list.id}`);
                            },
                          },
                        });
                      }}
                    >
                      «{list.name}» irá a la papelera con sus {plural(all.length, "tarea")}: nadie la verá, pero
                      podrás recuperarla con todo durante 30 días. Después se borrará definitivamente.
                    </ConfirmButton>
                  )}
                </div>
              }
            />

            <section aria-label="Resumen de la lista" className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-[18px] [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
              <Stat label="Tareas totales" value={all.length} hint="En esta lista" />
              <Stat
                label="Completadas"
                value={done}
                hint={`${all.length ? Math.round((done / all.length) * 100) : 0} % del total`}
              />
              <Stat label="Pendientes" value={all.length - done} hint="Por hacer o en curso" />
            </section>

            {actionError && <Alert>{actionError}</Alert>}

            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 @4xl:grid-cols-[minmax(0,1.9fr)_minmax(250px,0.8fr)]">
              <Panel
                title="Tareas"
                description="Ordenadas por fecha de vencimiento; las que no tienen fecha, al final."
                actions={
                  <div className="flex flex-wrap justify-end gap-2.5">
                    <ExportCalendarButton
                      calendarName={`TaskIn · ${list.name}`}
                      filename={`taskin-lista-${list.id}.ics`}
                      loadTasks={() => getTasks(list.id).then((ts) => ts.map((t) => ({ ...t, list_name: list.name })))}
                    />
                    <ButtonLink href={`/lists/${list.id}/tasks/new`}><span aria-hidden="true">＋</span> Nueva tarea</ButtonLink>
                  </div>
                }
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <Segmented label="Vista de las tareas" value={view} onChange={setView} options={VIEW_OPTIONS} />
                  <div className="flex flex-wrap items-center gap-3">
                    <Segmented
                      label="Filtrar por estado"
                      value={filter}
                      onChange={(v) => {
                        setTouched(true);
                        setFilter(v);
                      }}
                      options={[
                        { value: "all", label: "Todas" },
                        ...STATUS_ORDER.map((s) => ({ value: s, label: TASK_STATUS[s].label })),
                      ]}
                    />
                    {shared && (
                      <select
                        aria-label="Filtrar por responsable"
                        value={String(assignee)}
                        onChange={(e) => {
                          const v = e.target.value;
                          setTouched(true);
                          setAssignee(v === "all" || v === "none" ? v : Number(v));
                        }}
                        className={SELECT}
                      >
                        <option value="all">Responsable: todos</option>
                        <option value="none">Sin responsable</option>
                        {members.map((m) => (
                          <option key={m.user_id} value={m.user_id}>
                            {m.user_id === user.id ? `${m.username} (tú)` : m.username}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
                <LoadState load={filtered.load} loading="Cargando tareas…" onRetry={filtered.reload}>
                  {(byStatus) => {
                    const loaded = byStatus ?? all;
                    const tasks = visible(loaded);
                    if (tasks.length === 0 && view !== "calendar") {
                      return (
                        <p className="rounded-panel border border-dashed border-line p-6 text-center text-sm text-muted">
                          {all.length === 0
                            ? "Esta lista aún no tiene tareas. Crea la primera con «Nueva tarea»."
                            : "No hay tareas con estos filtros."}
                        </p>
                      );
                    }
                    return (
                      <TaskViews view={view} tasks={tasks} members={shared ? members : undefined} onChanged={refresh} />
                    );
                  }}
                </LoadState>
              </Panel>

              {/* Debajo de las tareas (tableta): Participantes y Detalles en dos columnas y el historial a lo ancho. */}
              <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 @2xl:grid-flow-row-dense @2xl:grid-cols-2 @2xl:[&>*:nth-child(2)]:col-span-2 @4xl:grid-cols-[minmax(0,1fr)] @4xl:[&>*:nth-child(2)]:col-span-1">
                <Panel
                  title="Participantes"
                  actions={
                    shared &&
                    isOwner && (
                      <Link href={`/lists/${list.id}/participants`} className="text-sm text-accent-text underline underline-offset-2 hover:decoration-2">
                        Gestionar
                      </Link>
                    )
                  }
                >
                  <ul className="flex flex-col">
                    {members.map((m) => (
                      <li key={m.user_id} className="flex items-center gap-2.5 border-b border-line py-2.5 last:border-b-0">
                        <span
                          aria-hidden="true"
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-chip text-xs font-bold"
                        >
                          {initials(m.username)}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                          {m.username}
                          {m.user_id === user.id && <span className="font-normal text-muted"> · Tú</span>}
                        </span>
                        <Pill>{m.is_owner ? "Propietario" : "Participante"}</Pill>
                      </li>
                    ))}
                  </ul>
                </Panel>
                <ActivityPanel listId={list.id} refreshKey={version} />
                <Panel title="Detalles de la lista">
                  <p className="text-sm leading-relaxed text-muted">
                    Propietario: {owner ? (owner.user_id === user.id ? "Tú" : owner.username) : "—"}
                    <br />
                    Tipo: {LIST_TYPE_LABEL[list.list_type]}
                    {list.due_date_required && (
                      <>
                        <br />
                        Fecha límite obligatoria en cada tarea
                      </>
                    )}
                  </p>
                  <p className="mt-3 text-xs leading-normal text-muted">
                    {shared
                      ? "Solo el propietario gestiona participantes y puede transferir la lista. Cualquier participante puede crear, editar y eliminar tareas, y abandonar la lista."
                      : list.is_default
                        ? "«Mis tareas» es tu lista personal por defecto y no se puede eliminar."
                        : "Lista personal: solo la ves tú y sus tareas no tienen responsables."}
                  </p>
                </Panel>
              </div>
            </div>
          </>
        );
      }}
    </LoadState>
  );
}
