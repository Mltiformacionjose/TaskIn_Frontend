"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { plural } from "@/features/lists/list-summary";
import { formatLocalDate, formatMoment } from "@/lib/dates";
import { restoreList } from "@/services/lists";
import { restoreTask } from "@/services/tasks";
import type { TrashList, TrashTask } from "@/types/api";

/** Ejecuta la recuperación y muestra `done` (o el error) encima de la papelera. */
export type Restore = (action: () => Promise<unknown>, done: ReactNode) => Promise<void>;

function Row({
  title,
  details,
  badge,
  label,
  onRestore,
}: {
  title: string;
  details: ReactNode;
  badge?: string;
  /** Nombre accesible del botón, p. ej. «Recuperar la lista Club». */
  label: string;
  onRestore: () => Promise<void>;
}) {
  const [pending, setPending] = useState(false);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-panel-2 p-4">
      <div className="min-w-0 flex-1 basis-56">
        <strong className="block text-sm break-words">{title}</strong>
        <small className="text-xs leading-normal text-muted">{details}</small>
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

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-panel border border-dashed border-line p-6 text-center text-sm text-muted">{children}</p>;
}

/** «hace 5 minutos», «ayer», «el 12 nov 2026». */
function when(isoDateTime: string): string {
  const text = formatMoment(isoDateTime);
  return /^\d/.test(text) ? `el ${text}` : text.toLowerCase();
}

export function ListRow({ list, restore }: { list: TrashList; restore: Restore }) {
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
            <Link href={`/lists/${list.id}`} className="font-semibold underline">
              Abrir la lista
            </Link>
          </>,
        )
      }
    />
  );
}

/** «ti», el nombre de quien la borró o «un usuario eliminado». */
export function deletedBy(task: TrashTask, currentUserId: number): string {
  if (task.deleted_by_id === null) return "un usuario eliminado";
  return task.deleted_by_id === currentUserId ? "ti" : (task.deleted_by_username ?? "");
}

export function TaskRow({ task, currentUserId, restore }: { task: TrashTask; currentUserId: number; restore: Restore }) {
  return (
    <Row
      title={task.title}
      label={`Recuperar la tarea ${task.title}`}
      details={
        <>
          En{" "}
          <Link href={`/lists/${task.list_id}`} className="text-accent-text underline underline-offset-2 hover:decoration-2">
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
            <Link href={`/lists/${task.list_id}/tasks/${task.id}`} className="font-semibold underline">
              Abrir la tarea
            </Link>
          </>,
        )
      }
    />
  );
}
