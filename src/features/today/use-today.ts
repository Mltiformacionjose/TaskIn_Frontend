"use client";

import { useToast } from "@/components/ui/toast";
import { useLoad } from "@/hooks/use-load";
import { announce, keepFocus } from "@/lib/announce";
import { celebrate } from "@/lib/celebrate";
import { errorMessage } from "@/services/errors";
import { getLists } from "@/services/lists";
import { getMyTasks, updateTask } from "@/services/tasks";
import type { ListSummary, MyTask, TaskStatus } from "@/types/api";

export type TodayData = { tasks: MyTask[]; lists: ListSummary[] };

/** Mis tareas y listas para «Hoy», y completar o reabrir una tarea con «Deshacer». */
export function useToday() {
  const toast = useToast();
  const { load, reload } = useLoad<TodayData>(() =>
    Promise.all([getMyTasks("assigned"), getLists()]).then(([tasks, lists]) => ({ tasks, lists })),
  );

  const setStatus = async (task: MyTask, status: TaskStatus) => {
    // El foco sigue al botón aunque la tarea cambie de sección.
    keepFocus(`today-${task.id}`);
    try {
      await updateTask(task.id, { status });
      if (status === "done") {
        celebrate();
        toast.show({
          message: `«${task.title}» completada.`,
          action: { label: "Deshacer", run: () => setStatus(task, task.status) },
        });
      } else {
        announce(`«${task.title}» vuelve a estar pendiente.`);
      }
      reload();
    } catch (error) {
      toast.show({ message: errorMessage(error) });
    }
  };

  return { load, reload, setStatus };
}
