"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Panel } from "@/components/ui/panel";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/dates";
import { deleteTask, restoreTask } from "@/services/tasks";
/** @import { Task, TaskList } from "@/types/api" */
import styles from "./edit-task-parts.module.css";

/**
 * Ruta de la tarea dentro de su lista y «Eliminar tarea».
 *
 * @param {{ list: TaskList; task: Task }} props
 */
export function EditTaskHeader({ list, task }) {
  return (
    <PageHeader
      eyebrow={
        <>
          <Link href="/lists" className={styles.crumbLink}>
            Mis listas
          </Link>{" "}
          /{" "}
          <Link href={`/lists/${list.id}`} className={styles.crumbLink}>
            {list.name}
          </Link>{" "}
          / Tareas
        </>
      }
      title="Editar tarea"
      description={`Modifica la tarea «${task.title}».`}
      actions={<DeleteTaskButton list={list} task={task} />}
    />
  );
}

/**
 * Envía la tarea a la papelera y ofrece «Deshacer» sin pasar por ella (RF-30).
 *
 * @param {{ list: TaskList; task: Task }} props
 */
function DeleteTaskButton({ list, task }) {
  const router = useRouter();
  const toast = useToast();

  const remove = async () => {
    await deleteTask(task.id);
    router.push(`/lists/${list.id}`);
    toast.show({
      message: `Tarea «${task.title}» enviada a la papelera.`,
      action: {
        label: "Deshacer",
        run: async () => {
          await restoreTask(task.id);
          router.push(`/lists/${list.id}/tasks/${task.id}`);
        },
      },
    });
  };

  return (
    <ConfirmButton label="Eliminar tarea" title="¿Eliminar esta tarea?" confirmLabel="Eliminar tarea" pendingLabel="Eliminando…" onConfirm={remove}>
      «{task.title}» irá a la papelera. Cualquier participante de la lista podrá recuperarla durante 30
      días; después se borrará definitivamente.
    </ConfirmButton>
  );
}

/**
 * Lista, autoría y fechas de la tarea.
 *
 * @param {{ list: TaskList; task: Task; creator: string }} props
 */
export function TaskInfoPanel({ list, task, creator }) {
  return (
    <Panel title="Datos de la tarea">
      <dl className={styles.details}>
        <dt className={styles.term}>Lista</dt>
        <dd>{list.name}</dd>
        <dt className={styles.term}>Creada por</dt>
        <dd>{creator}</dd>
        <dt className={styles.term}>Creada el</dt>
        <dd>{formatDate(task.created_at)}</dd>
        {task.completed_at && (
          <>
            <dt className={styles.term}>Completada el</dt>
            <dd>{formatDate(task.completed_at)}</dd>
          </>
        )}
      </dl>
    </Panel>
  );
}
