"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { FocusInvalid } from "@/components/ui/focus-invalid";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { LIMITS, validateNewPassword } from "@/lib/validation";
import { confirmPasswordReset } from "@/services/auth";
import { ApiError, errorMessage } from "@/services/errors";
import styles from "./reset-password-form.module.css";

/**
 * @typedef {Object} ResetState
 * @property {string} [password]
 * @property {string} [repeat]
 * @property {string} [formError]
 * @property {boolean} [tokenError]
 * @property {boolean} [done]
 */

/**
 * Nueva contraseña con el enlace de recuperación (RF-03, P-09: 30 minutos y
 * un solo uso). Al cambiarla se cierran todas las sesiones de la cuenta.
 *
 * @param {{ token: string }} props
 */
export function ResetPasswordForm({ token }) {
  const [state, formAction, pending] = useActionState(
    /**
     * @param {ResetState} _prev
     * @param {FormData} formData
     * @returns {Promise<ResetState>}
     */
    async (_prev, formData) => {
      const password = String(formData.get("password") ?? "");
      const repeat = String(formData.get("repeat") ?? "");
      const error = validateNewPassword(password);
      if (error) return { password: error };
      if (password !== repeat) return { repeat: "Las contraseñas no coinciden." };
      try {
        await confirmPasswordReset({ token, password });
        return { done: true };
      } catch (err) {
        if (err instanceof ApiError && err.code === "invalid_reset_token") return { formError: err.message, tokenError: true };
        return { formError: errorMessage(err) };
      }
    },
    {},
  );

  if (!token) {
    return (
      <Alert>
        El enlace no es válido. Pide uno nuevo desde{" "}
        <Link href="/forgot-password" className={styles.strongLink}>
          Recuperar contraseña
        </Link>
        .
      </Alert>
    );
  }

  if (state.done) {
    return (
      <>
        <Alert tone="success">Contraseña cambiada. Por seguridad, se han cerrado todas tus sesiones.</Alert>
        <ButtonLink href="/login" className={styles.fullWidth}>
          Ir a iniciar sesión
        </ButtonLink>
      </>
    );
  }

  return (
    <form action={formAction} noValidate>
      <FocusInvalid errors={state} />
      {state.formError && (
        <Alert>
          {state.formError}
          {state.tokenError && (
            <>
              {" "}
              <Link href="/forgot-password" className={styles.strongLink}>
                Pedir otro enlace
              </Link>
            </>
          )}
        </Alert>
      )}
      <TextField
        label="Nueva contraseña"
        name="password"
        type="password"
        autoComplete="new-password"
        maxLength={LIMITS.passwordMax}
        hint={`Al menos ${LIMITS.passwordMin} caracteres.`}
        error={state.password}
        required
      />
      <TextField
        label="Repite la contraseña"
        name="repeat"
        type="password"
        autoComplete="new-password"
        maxLength={LIMITS.passwordMax}
        error={state.repeat}
        required
      />
      <Button type="submit" className={styles.submit} disabled={pending}>
        {pending ? "Guardando…" : "Cambiar contraseña"}
      </Button>
    </form>
  );
}
