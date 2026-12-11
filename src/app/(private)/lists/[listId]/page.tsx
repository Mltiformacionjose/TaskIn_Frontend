import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { parseRouteId } from "@/lib/route-id";
import { ListDetailScreen } from "@/features/lists/list-detail-screen";
import shared from "@/styles/shared.module.css";

export const metadata: Metadata = { title: "Lista · TaskIn" };

// La sesión se comprueba en el navegador (SessionProvider, ADR-0008): el servidor no pinta esta
// página, así que Next.js no puede validar su navegación instantánea. Se excluye a propósito.
// Ponerlo en el layout de (private) no basta: la exclusión no se hereda a las páginas.
export const instant = false;

/** WF-003 Detalle de lista. */
export default function ListPage({ params }: PageProps<"/lists/[listId]">) {
  // Con Cache Components los parámetros son datos de la petición: se leen dentro de Suspense.
  return (
    <Suspense fallback={<p role="status" className={shared.muted}>Cargando…</p>}>
      <ListDetail params={params} />
    </Suspense>
  );
}

async function ListDetail({ params }: Pick<PageProps<"/lists/[listId]">, "params">) {
  const { listId } = await params;
  // Un identificador imposible («abc», «0», demasiado grande): la página no existe.
  const id = parseRouteId(listId);
  if (id === null) notFound();
  return <ListDetailScreen listId={id} />;
}
