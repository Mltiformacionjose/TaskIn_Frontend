"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { errorMessage } from "@/services/errors";
import { acceptInvitation, rejectInvitation } from "@/services/invitations";
import type { Invitation } from "@/types/api";

/** Una invitación recibida, con «Rechazar» y «Aceptar». `onDone` recibe el error o la lista aceptada. */
export function InvitationCard({ invitation, onDone }: { invitation: Invitation; onDone: (error?: string, listId?: number) => void }) {
  const [pending, setPending] = useState<"accept" | "reject" | null>(null);

  const respond = async (action: "accept" | "reject") => {
    setPending(action);
    try {
      const result = action === "accept" ? await acceptInvitation(invitation.id) : await rejectInvitation(invitation.id);
      onDone(undefined, action === "accept" ? result.list_id : undefined);
    } catch (error) {
      onDone(errorMessage(error));
    } finally {
      setPending(null);
    }
  };

  return (
    <li className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-panel-2 p-4">
      <span
        aria-hidden="true"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-[9px] bg-accent-tint text-sm font-bold text-accent-text"
      >
        {invitation.list_name.slice(0, 2).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <strong className="block truncate text-sm">{invitation.list_name}</strong>
        <small className="text-xs text-muted">
          Invitación de {invitation.owner_username} · {formatDate(invitation.created_at)}
        </small>
      </div>
      <Badge>Lista compartida</Badge>
      <div className="flex gap-2">
        <Button
          variant="ghost"
          disabled={pending !== null}
          aria-label={`Rechazar invitación a ${invitation.list_name}`}
          onClick={() => respond("reject")}
        >
          {pending === "reject" ? "Rechazando…" : "Rechazar"}
        </Button>
        <Button
          disabled={pending !== null}
          aria-label={`Aceptar invitación a ${invitation.list_name}`}
          onClick={() => respond("accept")}
        >
          {pending === "accept" ? "Aceptando…" : "Aceptar invitación"}
        </Button>
      </div>
    </li>
  );
}
