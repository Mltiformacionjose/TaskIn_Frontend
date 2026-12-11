"use client";

import Link from "next/link";
import { useState } from "react";
/** @import { ReactNode } from "react" */
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { plural } from "@/features/lists/list-summary";
import { formatLocalDate, formatMoment } from "@/lib/dates";
import { restoreList } from "@/services/lists";
import { restoreTask } from "@/services/tasks";
/** @import { TrashList, TrashTask } from "@/types/api" */
import shared from "@/styles/shared.module.css";
import styles from "./trash-rows.module.css";

/**
 * Ejecuta la recuperación y muestra `done` (o el error) encima de la papelera.
 *
 * @typedef {(action: () => Promise<unknown>, done: ReactNode) => Promise<void>} Restore
 */

/**
 * @typedef {Object} RowProps
 * @property {string} title
 * @property {ReactNode} details
 * @property {string} [badge]
 * @property {string} label Nombre accesible del botón, p. ej. «Recuperar la lista Club».
 * @property {() => Promise<void>} onRestore
 */

/** @param {RowProps} props */
function Row({
  title,
  details,
  badge,
  label,
  onRestore,
}) {
  const [pending, setPending] = useState(false);
  return (
    <li className={styles.row}>
      <div className={styles.rowText}>
        <strong className={styles.name}>{title}</strong>
        <small className={styles.meta}>{details}</small>
      </div>
      {badge && <Badge>{badge}</Badge>}
      <Button
        variant="secondary"
        aria-label={label}
        disabled={pending}
        onClick={async () => {
          setPending(true);
          try {
            await onRestore();
          } finally {
            setPending(false);
          }
        }}
      >
        {pending ? "Recuperando…" : "Recuperar"}
      </Button>
    </li>
  );
}

/** @param {{ children: ReactNode }} props */
export function Empty({ children }) {
  return <p className={shared.empty}>{children}</p>;
}

/**
 * «hace 5 minutos», «ayer», «el 12 nov 2026».
 *
 * @param {string} isoDateTime
 * @returns {string}
 */
function when(isoDateTime) {
  const text = formatMoment(isoDateTime);
  return /^\d/.test(text) ? `el ${text}` : text.toLowerCase();
}

/** @param {{ list: TrashList; restore: Restore }} props */
export function ListRow({ list, restore }) {
  return (
    <Row
      title={list.name}
      badge={list.list_type === "shared" ? "Compartida" : "Personal"}
      label={`Recuperar la lista ${list.name}`}
      details={
        <>
          {plural(list.task_count, "tarea")} · Eliminada {when(list.deleted_at)} · Se borrará el{" "}
          {formatLocalDate(list.purge_at)}
        </>
      }
      onRestore={() =>
        restore(
          () => restoreList(list.id),
          <>
            Lista «{list.name}» recuperada.{" "}
            <Link href={`/lists/${list.id}`} className={styles.strongLink}>
              Abrir la lista
            </Link>
          </>,
        )
      }
    />
  );
}

/**
 * «ti», el nombre de quien la borró o «un usuario eliminado».
 *
 * @param {TrashTask} task
 * @param {number} currentUserId
 * @returns {string}
 */
export function deletedBy(task, currentUserId) {
  if (task.deleted_by_id === null) return "un usuario eliminado";
  return task.deleted_by_id === currentUserId ? "ti" : (task.deleted_by_username ?? "");
}

/** @param {{ task: TrashTask; currentUserId: number; restore: Restore }} props */
export function TaskRow({ task, currentUserId, restore }) {
  return (
    <Row
      title={task.title}
      label={`Recuperar la tarea ${task.title}`}
      details={
        <>
          En{" "}
          <Link href={`/lists/${task.list_id}`} className={shared.link}>
            {task.list_name}
          </Link>{" "}
          · Eliminada por {deletedBy(task, currentUserId)} {when(task.deleted_at)} · Se borrará el {formatLocalDate(task.purge_at)}
        </>
      }
      onRestore={() =>
        restore(
          () => restoreTask(task.id),
          <>
            Tarea «{task.title}» recuperada.{" "}
            <Link href={`/lists/${task.list_id}/tasks/${task.id}`} className={styles.strongLink}>
              Abrir la tarea
            </Link>
          </>,
        )
      }
    />
  );
}
