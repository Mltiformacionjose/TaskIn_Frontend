/** @import { Metadata } from "next" */
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { parseRouteId } from "@/lib/route-id";
import { EditTaskScreen } from "@/features/tasks/edit-task-screen";
import shared from "@/styles/shared.module.css";

/** @type {Metadata} */
export const metadata = { title: "Editar tarea · TaskIn" };

// La sesión se comprueba en el navegador (SessionProvider, ADR-0008): el servidor no pinta esta
// página, así que Next.js no puede validar su navegación instantánea. Se excluye a propósito.
// Ponerlo en el layout de (private) no basta: la exclusión no se hereda a las páginas.
export const instant = false;

/**
 * WF-004 Editar tarea.
 *
 * @param {{ params: Promise<{ listId: string; taskId: string }> }} props
 */
export default function EditTaskPage({ params }) {
  // Con Cache Components los parámetros son datos de la petición: se leen dentro de Suspense.
  return (
    <Suspense fallback={<p role="status" className={shared.muted}>Cargando…</p>}>
      <EditTask params={params} />
    </Suspense>
  );
}

/** @param {{ params: Promise<{ listId: string; taskId: string }> }} props */
async function EditTask({ params }) {
  const { listId, taskId } = await params;
  // Un identificador imposible («abc», «0», demasiado grande): la página no existe.
  const list = parseRouteId(listId);
  const task = parseRouteId(taskId);
  if (list === null || task === null) notFound();
  return <EditTaskScreen listId={list} taskId={task} />;
}
