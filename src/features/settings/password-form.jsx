"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { FocusInvalid } from "@/components/ui/focus-invalid";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { LIMITS, validateNewPassword } from "@/lib/validation";
import { changePassword } from "@/services/auth";
import { ApiError, errorMessage } from "@/services/errors";
import styles from "./password-form.module.css";

/**
 * @typedef {Object} PasswordState
 * @property {{ current_password?: string; new_password?: string; repeat?: string }} errors
 * @property {string} [formError]
 * @property {boolean} [done]
 * @property {number} round Cambia en cada cambio correcto para vaciar el formulario.
 */

/** RF-05: cambiar la contraseña. Cierra las demás sesiones; esta sigue abierta. */
export function PasswordForm() {
  const [state, formAction, pending] = useActionState(
    /**
     * @param {PasswordState} prev
     * @param {FormData} formData
     * @returns {Promise<PasswordState>}
     */
    async (prev, formData) => {
      const current = String(formData.get("current_password") ?? "");
      const next = String(formData.get("new_password") ?? "");
      const repeat = String(formData.get("repeat") ?? "");
      const round = prev.round;
      if (!current) return { round, errors: { current_password: "Escribe tu contraseña actual." } };
      const error = validateNewPassword(next);
      if (error) return { round, errors: { new_password: error } };
      if (next !== repeat) return { round, errors: { repeat: "Las contraseñas no coinciden." } };
      try {
        await changePassword({ current_password: current, new_password: next });
        return { round: round + 1, errors: {}, done: true };
      } catch (err) {
        if (err instanceof ApiError && err.fields.includes("current_password"))
          return { round, errors: { current_password: errorMessage(err) } };
        if (err instanceof ApiError && err.fields.includes("new_password"))
          return { round, errors: { new_password: errorMessage(err) } };
        return { round, errors: {}, formError: errorMessage(err) };
      }
    },
    { round: 0, errors: {} },
  );

  return (
    <form action={formAction} noValidate key={state.round}>
      <FocusInvalid errors={state.errors} />
      {state.done && (
        <Alert tone="success">Contraseña cambiada. Se han cerrado tus sesiones en otros dispositivos.</Alert>
      )}
      {state.formError && <Alert>{state.formError}</Alert>}
      <TextField
        label="Contraseña actual"
        name="current_password"
        type="password"
        autoComplete="current-password"
        maxLength={LIMITS.passwordMax}
        error={state.errors.current_password}
        required
      />
      <div className={styles.fields}>
        <TextField
          label="Nueva contraseña"
          name="new_password"
          type="password"
          autoComplete="new-password"
          maxLength={LIMITS.passwordMax}
          hint={`Al menos ${LIMITS.passwordMin} caracteres.`}
          error={state.errors.new_password}
          required
        />
        <TextField
          label="Repite la nueva contraseña"
          name="repeat"
          type="password"
          autoComplete="new-password"
          maxLength={LIMITS.passwordMax}
          error={state.errors.repeat}
          required
        />
      </div>
      <div className={styles.actions}>
        <Button type="submit" disabled={pending}>
          {pending ? "Cambiando…" : "Cambiar contraseña"}
        </Button>
      </div>
    </form>
  );
}
