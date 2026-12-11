import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { parseRouteId } from "@/lib/route-id";
import { ParticipantsScreen } from "@/features/invitations/participants-screen";
import shared from "@/styles/shared.module.css";

export const metadata: Metadata = { title: "Participantes · TaskIn" };

// La sesión se comprueba en el navegador (SessionProvider, ADR-0008): el servidor no pinta esta
// página, así que Next.js no puede validar su navegación instantánea. Se excluye a propósito.
// Ponerlo en el layout de (private) no basta: la exclusión no se hereda a las páginas.
export const instant = false;

/** WF-005 Gestionar participantes. */
export default function ParticipantsPage({ params }: PageProps<"/lists/[listId]/participants">) {
  // Con Cache Components los parámetros son datos de la petición: se leen dentro de Suspense.
  return (
    <Suspense fallback={<p role="status" className={shared.muted}>Cargando…</p>}>
      <Participants params={params} />
    </Suspense>
  );
}

async function Participants({ params }: Pick<PageProps<"/lists/[listId]/participants">, "params">) {
  const { listId } = await params;
  // Un identificador imposible («abc», «0», demasiado grande): la página no existe.
  const id = parseRouteId(listId);
  if (id === null) notFound();
  return <ParticipantsScreen listId={id} />;
}
