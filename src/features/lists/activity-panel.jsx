"use client";

import Link from "next/link";
/** @import { ReactNode } from "react" */
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { useSession } from "@/features/auth/session-provider";
import { TASK_STATUS } from "@/features/tasks/status";
import { useLoad } from "@/hooks/use-load";
import { formatMoment } from "@/lib/dates";
import { getActivity } from "@/services/lists";
/** @import { Activity } from "@/types/api" */
import shared from "@/styles/shared.module.css";
import styles from "./activity-panel.module.css";

/**
 * Nombre de quien hizo la acción; sin nombre si eliminó su cuenta (RF-07).
 *
 * @param {{ name: string | null; me: boolean }} props
 */
function Who({ name, me }) {
  return (
    <strong className={styles.who}>
      {name ?? "Usuario eliminado"}
      {me && <span className={styles.role}> (tú)</span>}
    </strong>
  );
}

/**
 * Frase de una entrada del historial (RF-31).
 *
 * @param {Activity} entry
 * @param {number} listId
 * @param {number} currentUserId
 * @returns {ReactNode}
 */
export function describeActivity(entry, listId, currentUserId) {
  const actor = <Who name={entry.actor_username} me={entry.actor_id !== null && entry.actor_id === currentUserId} />;
  const target = <Who name={entry.target_username} me={entry.target_user_id === currentUserId} />;
  const task =
    entry.task_id !== null ? (
      <Link href={`/lists/${listId}/tasks/${entry.task_id}`} className={shared.link}>
        «{entry.task_title}»
      </Link>
    ) : (
      <span>«{entry.task_title}»</span>
    );
  switch (entry.action) {
    case "task_created":
      return <>{actor} creó {task}</>;
    case "task_updated":
      return <>{actor} editó {task}</>;
    case "task_status_changed":
      return (
        <>
          {actor} pasó {task} a <strong>{entry.detail ? TASK_STATUS[entry.detail].label : "otro estado"}</strong>
        </>
      );
    case "task_deleted":
      return <>{actor} envió {task} a la papelera</>;
    case "task_restored":
      return <>{actor} recuperó {task} de la papelera</>;
    case "member_joined":
      return <>{target} se unió a la lista</>;
    case "member_left":
      return <>{target} abandonó la lista</>;
    case "member_removed":
      return <>{actor} expulsó a {target}</>;
    case "owner_changed":
      return <>{actor} transfirió la lista a {target}</>;
    case "list_updated":
      return <>{actor} editó la lista</>;
    case "list_deleted":
      return <>{actor} envió la lista a la papelera</>;
    case "list_restored":
      return <>{actor} recuperó la lista de la papelera</>;
  }
}

/** @param {{ entries: Activity[]; listId: number; empty: string }} props */
export function ActivityList({ entries, listId, empty }) {
  const { user } = useSession();
  if (entries.length === 0) return <p className={styles.empty}>{empty}</p>;
  return (
    <ol className={styles.list}>
      {entries.map((entry) => (
        <li key={entry.id} className={styles.item}>
          <p>{describeActivity(entry, listId, user.id)}</p>
          <time dateTime={entry.created_at} className={styles.time}>
            {formatMoment(entry.created_at)}
          </time>
        </li>
      ))}
    </ol>
  );
}

/**
 * Panel «Actividad reciente» del detalle de lista (RF-31): las 20 últimas
 * acciones. `refreshKey` cambia cuando la pantalla modifica algo.
 *
 * @param {{ listId: number; refreshKey: number }} props
 */
export function ActivityPanel({ listId, refreshKey }) {
  const { load, reload } = useLoad(() => getActivity(listId, { limit: 20 }), `${listId}/${refreshKey}`);
  return (
    <Panel title="Actividad reciente">
      {load.status === "ready" ? (
        <ActivityList entries={load.data} listId={listId} empty="Todavía no hay actividad en esta lista." />
      ) : (
        <LoadState load={load} loading="Cargando actividad…" onRetry={reload} />
      )}
    </Panel>
  );
}
