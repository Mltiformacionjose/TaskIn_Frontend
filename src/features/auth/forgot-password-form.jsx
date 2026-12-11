"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { FocusInvalid } from "@/components/ui/focus-invalid";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { LIMITS, validateLogin } from "@/lib/validation";
import { requestPasswordReset } from "@/services/auth";
import { errorMessage } from "@/services/errors";
import styles from "./forgot-password-form.module.css";

/**
 * @typedef {Object} ForgotState
 * @property {string} email
 * @property {string} [error]
 * @property {string} [formError]
 * @property {boolean} [sent]
 */

/** Formulario de WF-009. El mensaje final es el mismo exista o no la cuenta. */
export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    /**
     * @param {ForgotState} _prev
     * @param {FormData} formData
     * @returns {Promise<ForgotState>}
     */
    async (_prev, formData) => {
      const email = String(formData.get("email") ?? "").trim();
      const error = validateLogin({ email, password: "-" }).email;
      if (error) return { email, error };
      try {
        await requestPasswordReset(email);
        return { email, sent: true };
      } catch (err) {
        return { email, formError: errorMessage(err) };
      }
    },
    { email: "" },
  );

  if (state.sent) {
    return (
      <Alert tone="success">
        Si existe una cuenta con esa dirección, recibirás instrucciones para restablecer tu contraseña. Si no lo ves en unos minutos, mira en la carpeta de spam.
      </Alert>
    );
  }

  return (
    <form action={formAction} noValidate>
      <FocusInvalid errors={state} />
      {state.formError && <Alert>{state.formError}</Alert>}
      <TextField
        label="Correo electrónico"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="tu@correo.com"
        maxLength={LIMITS.emailMax}
        defaultValue={state.email}
        error={state.error}
        required
      />
      <Button type="submit" className={styles.submit} disabled={pending}>
        {pending ? "Enviando…" : "Enviar instrucciones"}
      </Button>
    </form>
  );
}
