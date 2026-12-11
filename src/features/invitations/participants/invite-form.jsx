"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { FocusInvalid } from "@/components/ui/focus-invalid";
import { LIMITS } from "@/lib/validation";
import { errorMessage } from "@/services/errors";
import { invite } from "@/services/invitations";
import styles from "./invite-form.module.css";

/**
 * @typedef {Object} InviteState
 * @property {string} identifier
 * @property {string} [error]
 * @property {string} [sent]
 */

/**
 * Invitar por correo o nombre de usuario (D-13). Los errores de la API se muestran en el campo.
 *
 * @param {{ listId: number; onInvited: () => void }} props
 */
export function InviteForm({ listId, onInvited }) {
  const [state, formAction, pending] = useActionState(
    /**
     * @param {InviteState} _prev
     * @param {FormData} formData
     * @returns {Promise<InviteState>}
     */
    async (_prev, formData) => {
      const identifier = String(formData.get("identifier") ?? "").trim();
      if (!identifier) return { identifier, error: "Escribe el correo o el nombre de usuario." };
      try {
        const invitation = await invite(listId, identifier);
        onInvited();
        return { identifier: "", sent: invitation.invited_username };
      } catch (error) {
        // Persona inexistente, ya participa o ya tiene invitación.
        return { identifier, error: errorMessage(error) };
      }
    },
    { identifier: "" },
  );

  return (
    <form action={formAction} noValidate>
      <FocusInvalid errors={state} />
      {state.sent && <Alert tone="success">Invitación enviada a {state.sent}.</Alert>}
      <TextField
        key={state.sent ?? "form"}
        label="Correo electrónico o nombre de usuario"
        name="identifier"
        placeholder="persona@correo.com"
        maxLength={LIMITS.emailMax}
        defaultValue={state.identifier}
        error={state.error}
        hint="Solo se puede invitar a personas que ya tengan una cuenta en TaskIn."
      />
      <div className={styles.header}>
        <p className={styles.hint}>ⓘ La invitación quedará pendiente hasta que la otra persona la acepte.</p>
        <Button type="submit" disabled={pending}>
          {pending ? "Enviando…" : <><span aria-hidden="true">＋</span> Enviar invitación</>}
        </Button>
      </div>
    </form>
  );
}
