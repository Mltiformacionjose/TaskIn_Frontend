"use client";

import { useRouter } from "next/navigation";
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { useSession } from "@/features/auth/session-provider";
import { ActivityList } from "@/features/lists/activity-panel";
import { EditTaskHeader, TaskInfoPanel } from "./edit/edit-task-parts";
import { creatorName, useEditTask } from "./edit/use-edit-task";
import { TaskForm } from "./task-form";

/**
 * WF-004 en modo edición (RF-19, RF-22, RF-24): el mismo formulario, con los datos de la tarea y
 * el estado editable. Cualquier miembro de la lista puede editarla y enviarla a la papelera
 * (RF-25, RF-30). Si otra persona la cambia mientras tanto, al guardar se avisa y se ofrece cargar
 * la versión actual (RF-29). Esta pantalla solo compone: datos en `useEditTask`, partes en `edit/`.
 */
export function EditTaskScreen({ listId, taskId }: { listId: number; taskId: number }) {
  const { user } = useSession();
  const router = useRouter();
  const { load, reload } = useEditTask(listId, taskId);
  if (load.status !== "ready") return <LoadState load={load} loading="Cargando tarea…" onRetry={reload} />;

  const { list, members, task, history } = load.data;
  return (
    <>
      <EditTaskHeader list={list} task={task} />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 @4xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,0.9fr)]">
        <Panel title="Información de la tarea" description="Cambia lo que necesites y guarda.">
          {/* La clave rehace el formulario con los datos nuevos al recargar tras un conflicto (RF-29). */}
          <TaskForm
            key={task.updated_at}
            list={list}
            members={members}
            currentUserId={user.id}
            task={task}
            onSaved={() => router.push(`/lists/${listId}`)}
            onReload={reload}
          />
        </Panel>
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 @2xl:grid-cols-2 @4xl:grid-cols-[minmax(0,1fr)]">
          <TaskInfoPanel list={list} task={task} creator={creatorName(task, members, user.id)} />
          {/* RF-31 y RF-32: quién cambió la tarea y su estado, y cuándo. */}
          <Panel title="Historial" description="Cambios de esta tarea, del más reciente al más antiguo.">
            <ActivityList entries={history} listId={list.id} empty="Sin cambios registrados." />
          </Panel>
        </div>
      </div>
    </>
  );
}
