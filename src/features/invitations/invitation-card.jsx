"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { errorMessage } from "@/services/errors";
import { acceptInvitation, rejectInvitation } from "@/services/invitations";
/** @import { Invitation } from "@/types/api" */
import styles from "./invitation-card.module.css";

/**
 * Una invitación recibida, con «Rechazar» y «Aceptar». `onDone` recibe el error o la lista aceptada.
 *
 * @param {{ invitation: Invitation; onDone: (error?: string, listId?: number) => void }} props
 */
export function InvitationCard({ invitation, onDone }) {
  const [pending, setPending] = useState(/** @type {"accept" | "reject" | null} */ (null));

  /** @param {"accept" | "reject"} action */
  const respond = async (action) => {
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
    <li className={styles.card}>
      <span
        aria-hidden="true"
        className={styles.icon}
      >
        {invitation.list_name.slice(0, 2).toUpperCase()}
      </span>
      <div className={styles.text}>
        <strong className={styles.name}>{invitation.list_name}</strong>
        <small className={styles.meta}>
          Invitación de {invitation.owner_username} · {formatDate(invitation.created_at)}
        </small>
      </div>
      <Badge>Lista compartida</Badge>
      <div className={styles.actions}>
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
