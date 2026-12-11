"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { plural } from "@/features/lists/list-summary";
import { useLoad } from "@/hooks/use-load";
import { getReceivedInvitations } from "@/services/invitations";
import type { Invitation } from "@/types/api";
import { useInboxCounts } from "@/features/inbox/inbox-counts";
import { InvitationCard } from "./invitation-card";

/**
 * WF-013 Invitaciones recibidas (RF-11, RF-12): las pendientes, con aceptar o
 * rechazar. Al aceptar, la lista aparece en «Mis listas» (CA-07).
 */
export function InvitationsScreen() {
  const router = useRouter();
  const { report: reportCounts, refresh: refreshCounts } = useInboxCounts();
  const [message, setMessage] = useState<{ tone: "danger" | "success"; text: string } | null>(null);
  const { load, reload } = useLoad(getReceivedInvitations);

  // El contador de la barra lateral sale de estos mismos datos: sin otra petición.
  useEffect(() => {
    if (load.status === "ready") reportCounts({ invitations: load.data.length });
  }, [load, reportCounts]);

  const done = (error?: string, acceptedListId?: number) => {
    if (error) {
      reload();
      setMessage({ tone: "danger", text: error });
    } else if (acceptedListId) {
      // Esta pantalla se cierra al ir a la lista: el contador se pide aparte.
      refreshCounts("invitations");
      router.push(`/lists/${acceptedListId}`);
    } else {
      reload();
      setMessage({ tone: "success", text: "Invitación rechazada." });
    }
  };

  return (
    <>
      <PageHeader eyebrow="Colaboración" title="Invitaciones recibidas" description="Revisa las invitaciones a listas compartidas." />
      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      {load.status !== "ready" ? (
        <LoadState load={load} loading="Cargando invitaciones…" onRetry={reload} />
      ) : (
        <InvitationsPanel invitations={load.data} onDone={done} />
      )}
    </>
  );
}

function InvitationsPanel({ invitations, onDone }: { invitations: Invitation[]; onDone: (error?: string, listId?: number) => void }) {
  return (
    <Panel
      title="Pendientes de respuesta"
      actions={<span className="text-sm text-muted">{plural(invitations.length, "invitación", "invitaciones")}</span>}
    >
      {invitations.length === 0 ? (
        <p className="rounded-panel border border-dashed border-line p-6 text-center text-sm text-muted">
          No tienes invitaciones pendientes.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {invitations.map((invitation) => (
            <InvitationCard key={invitation.id} invitation={invitation} onDone={onDone} />
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs leading-normal text-muted">
        Al aceptar, pasarás a formar parte de la lista y podrás consultar y gestionar sus tareas. Una invitación
        pendiente no concede acceso.
      </p>
    </Panel>
  );
}
