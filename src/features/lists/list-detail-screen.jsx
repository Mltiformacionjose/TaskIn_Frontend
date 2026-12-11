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
import styles from "./list-detail-screen.module.css";

/**
 * WF-003 Detalle de lista (RF-21, RF-23, RF-24): resumen, tareas filtradas por estado y por
 * responsable, vistas como Lista, Calendario (WF-011) o Kanban (WF-012), participantes,
 * historial y datos de la lista. Esta pantalla solo compone: los datos y el estado están en
 * `useListDetail`, las reglas en `list-detail-model.js` y cada parte en `detail/`.
 *
 * @param {{ listId: number }} props
 */
export function ListDetailScreen({ listId }) {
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

      <section aria-label="Resumen de la lista" className={styles.stats}>
        <StatCard label="Tareas totales" value={all.length} hint="En esta lista" />
        <StatCard label="Completadas" value={done} hint={`${percentOf(done, all.length)} % del total`} />
        <StatCard label="Pendientes" value={all.length - done} hint="Por hacer o en curso" />
      </section>

      {detail.actionError && <Alert>{detail.actionError}</Alert>}

      <div className={styles.layout}>
        <ListTasksPanel list={list} members={members} all={all} currentUserId={user.id} detail={detail} />

        {/* Debajo de las tareas (tableta): Participantes y Detalles en dos columnas y el historial a lo ancho. */}
        <div className={styles.side}>
          <MembersPanel list={list} members={members} currentUserId={user.id} canManage={shared && isOwner} />
          <ActivityPanel listId={list.id} refreshKey={detail.version} />
          <ListDetailsPanel list={list} members={members} currentUserId={user.id} />
        </div>
      </div>
    </>
  );
}
