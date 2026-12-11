"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Panel } from "@/components/ui/panel";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/dates";
import { deleteTask, restoreTask } from "@/services/tasks";
import type { Task, TaskList } from "@/types/api";

/** Ruta de la tarea dentro de su lista y «Eliminar tarea». */
export function EditTaskHeader({ list, task }: { list: TaskList; task: Task }) {
  return (
    <PageHeader
      eyebrow={
        <>
          <Link href="/lists" className="hover:underline">
            Mis listas
          </Link>{" "}
          /{" "}
          <Link href={`/lists/${list.id}`} className="hover:underline">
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

/** Envía la tarea a la papelera y ofrece «Deshacer» sin pasar por ella (RF-30). */
function DeleteTaskButton({ list, task }: { list: TaskList; task: Task }) {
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

/** Lista, autoría y fechas de la tarea. */
export function TaskInfoPanel({ list, task, creator }: { list: TaskList; task: Task; creator: string }) {
  return (
    <Panel title="Datos de la tarea">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
        <dt className="text-muted">Lista</dt>
        <dd>{list.name}</dd>
        <dt className="text-muted">Creada por</dt>
        <dd>{creator}</dd>
        <dt className="text-muted">Creada el</dt>
        <dd>{formatDate(task.created_at)}</dd>
        {task.completed_at && (
          <>
            <dt className="text-muted">Completada el</dt>
            <dd>{formatDate(task.completed_at)}</dd>
          </>
        )}
      </dl>
    </Panel>
  );
}
