"use client";

import { useState, type ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { useSession } from "@/features/auth/session-provider";
import { plural } from "@/features/lists/list-summary";
import { useLoad } from "@/hooks/use-load";
import { errorMessage } from "@/services/errors";
import { getTrash } from "@/services/lists";
import { Empty, ListRow, TaskRow, type Restore } from "./trash-rows";

type Trash = Awaited<ReturnType<typeof getTrash>>;

type Message = { tone: "danger" | "success"; text: ReactNode };

/**
 * Papelera (RF-18, RF-30; no diseñada en el prototipo). Mis listas eliminadas
 * (solo su propietario las recupera, con todo lo que tenían) y las tareas
 * eliminadas de mis listas (las recupera cualquier participante). A los 30
 * días se borran de forma definitiva (tarea diaria del backend).
 */
export function TrashScreen() {
  const { user } = useSession();
  const { load, reload } = useLoad(getTrash);
  const [message, setMessage] = useState<Message | null>(null);

  const restore: Restore = async (action, done) => {
    setMessage(null);
    try {
      await action();
      setMessage({ tone: "success", text: done });
    } catch (error) {
      setMessage({ tone: "danger", text: errorMessage(error) });
    }
    reload();
  };

  return (
    <>
      <PageHeader
        eyebrow="Organización"
        title="Papelera"
        description="Lo que eliminas se guarda aquí 30 días; después se borra de forma definitiva."
      />
      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      {load.status !== "ready" ? (
        <LoadState load={load} loading="Cargando papelera…" onRetry={reload} />
      ) : (
        <TrashPanels trash={load.data} currentUserId={user.id} restore={restore} />
      )}
    </>
  );
}

/** Listas y tareas de la papelera, cada grupo en su panel. */
function TrashPanels({ trash, currentUserId, restore }: { trash: Trash; currentUserId: number; restore: Restore }) {
  return (
    <div className="grid gap-5">
      <Panel
        title="Listas"
        description="Tus listas eliminadas. Vuelven con sus tareas y participantes."
        actions={<span className="text-sm whitespace-nowrap text-muted">{plural(trash.lists.length, "lista")}</span>}
      >
        {trash.lists.length === 0 ? (
          <Empty>No tienes listas en la papelera.</Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {trash.lists.map((list) => (
              <ListRow key={list.id} list={list} restore={restore} />
            ))}
          </ul>
        )}
      </Panel>
      <Panel
        title="Tareas"
        description="Tareas eliminadas de tus listas. Cualquier participante puede recuperarlas."
        actions={<span className="text-sm whitespace-nowrap text-muted">{plural(trash.tasks.length, "tarea")}</span>}
      >
        {trash.tasks.length === 0 ? (
          <Empty>No hay tareas en la papelera.</Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {trash.tasks.map((task) => (
              <TaskRow key={task.id} task={task} currentUserId={currentUserId} restore={restore} />
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs leading-normal text-muted">
          Las tareas de una lista que está en la papelera no aparecen aquí: vuelven al recuperar la lista.
        </p>
      </Panel>
    </div>
  );
}
