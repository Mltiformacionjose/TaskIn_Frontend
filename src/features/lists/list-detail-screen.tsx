"use client";

import { Alert } from "@/components/ui/alert";
import { LoadState } from "@/components/ui/load-state";
import { StatCard } from "@/components/ui/stat-card";
import { useSession } from "@/features/auth/session-provider";
import { ActivityPanel } from "./activity-panel";
import { percentOf } from "./detail/list-detail-model";
import { ListHeader } from "./detail/list-header";
import { ListDetailsPanel, MembersPanel } from "./detail/list-side-panels";
import { ListTasksPanel } from "./detail/list-tasks-panel";
import { useListDetail } from "./detail/use-list-detail";

/**
 * WF-003 Detalle de lista (RF-21, RF-23, RF-24): resumen, tareas filtradas por estado y por
 * responsable, vistas como Lista, Calendario (WF-011) o Kanban (WF-012), participantes,
 * historial y datos de la lista. Esta pantalla solo compone: los datos y el estado están en
 * `useListDetail`, las reglas en `list-detail-model.ts` y cada parte en `detail/`.
 */
export function ListDetailScreen({ listId }: { listId: number }) {
  const { user } = useSession();
  const detail = useListDetail(listId);
  const { load, reload } = detail;
  if (load.status !== "ready") return <LoadState load={load} loading="Cargando lista…" onRetry={reload} />;

  const { list, members, all } = load.data;
  const isOwner = list.owner_id === user.id;
  const shared = list.list_type === "shared";
  const done = all.filter((t) => t.status === "done").length;

  return (
    <>
      <ListHeader list={list} isOwner={isOwner} taskCount={all.length} onSaved={() => detail.refresh()} />

      <section aria-label="Resumen de la lista" className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-[18px] [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
        <StatCard label="Tareas totales" value={all.length} hint="En esta lista" />
        <StatCard label="Completadas" value={done} hint={`${percentOf(done, all.length)} % del total`} />
        <StatCard label="Pendientes" value={all.length - done} hint="Por hacer o en curso" />
      </section>

      {detail.actionError && <Alert>{detail.actionError}</Alert>}

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 @4xl:grid-cols-[minmax(0,1.9fr)_minmax(250px,0.8fr)]">
        <ListTasksPanel list={list} members={members} all={all} currentUserId={user.id} detail={detail} />

        {/* Debajo de las tareas (tableta): Participantes y Detalles en dos columnas y el historial a lo ancho. */}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 @2xl:grid-flow-row-dense @2xl:grid-cols-2 @2xl:[&>*:nth-child(2)]:col-span-2 @4xl:grid-cols-[minmax(0,1fr)] @4xl:[&>*:nth-child(2)]:col-span-1">
          <MembersPanel list={list} members={members} currentUserId={user.id} canManage={shared && isOwner} />
          <ActivityPanel listId={list.id} refreshKey={detail.version} />
          <ListDetailsPanel list={list} members={members} currentUserId={user.id} />
        </div>
      </div>
    </>
  );
}
