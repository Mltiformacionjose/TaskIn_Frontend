"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { FocusInvalid } from "@/components/ui/focus-invalid";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { useSession } from "@/features/auth/session-provider";
import { LIMITS, hasErrors, validateProfile } from "@/lib/validation";
import { updateProfile } from "@/services/auth";
import { ApiError, errorMessage } from "@/services/errors";
import styles from "./profile-form.module.css";

/**
 * @typedef {Object} ProfileState
 * @property {string} username
 * @property {string} email
 * @property {{ username?: string; email?: string; current_password?: string }} errors
 * @property {string} [formError]
 * @property {boolean} [saved]
 */

/**
 * RF-05: cambiar el nombre de usuario y el correo. Cambiar el correo pide la
 * contraseña actual, porque el correo es la vía para recuperar la cuenta.
 */
export function ProfileForm() {
  const { user, setUser } = useSession();
  const [email, setEmail] = useState(user.email);
  const emailChanges = email.trim().toLowerCase() !== user.email.toLowerCase();

  const [state, formAction, pending] = useActionState(
    /**
     * @param {ProfileState} _prev
     * @param {FormData} formData
     * @returns {Promise<ProfileState>}
     */
    async (_prev, formData) => {
      const username = String(formData.get("username") ?? "").trim();
      const newEmail = String(formData.get("email") ?? "").trim();
      const currentPassword = String(formData.get("current_password") ?? "");
      const errors = validateProfile({ username, email: newEmail });
      if (hasErrors(errors)) return { username, email: newEmail, errors };
      const changingEmail = newEmail.toLowerCase() !== user.email.toLowerCase();
      if (changingEmail && !currentPassword)
        return { username, email: newEmail, errors: { current_password: "Escribe tu contraseña actual para cambiar el correo." } };
      try {
        const saved = await updateProfile({
          username,
          email: newEmail,
          ...(changingEmail ? { current_password: currentPassword } : {}),
        });
        setUser(saved);
        setEmail(saved.email);
        return { username: saved.username, email: saved.email, errors: {}, saved: true };
      } catch (error) {
        const field =
          error instanceof ApiError
            ? (/** @type {const} */ (["username", "email", "current_password"])).find((f) => error.fields.includes(f))
            : undefined;
        if (field) return { username, email: newEmail, errors: { [field]: errorMessage(error) } };
        return { username, email: newEmail, errors: {}, formError: errorMessage(error) };
      }
    },
    { username: user.username, email: user.email, errors: {} },
  );

  return (
    <form action={formAction} noValidate>
      <FocusInvalid errors={state.errors} />
      {state.saved && <Alert tone="success">Datos de la cuenta guardados.</Alert>}
      {state.formError && <Alert>{state.formError}</Alert>}
      <div className={styles.fields}>
        <TextField
          label="Nombre de usuario"
          name="username"
          autoComplete="username"
          maxLength={LIMITS.usernameMax}
          defaultValue={state.username}
          error={state.errors.username}
          required
        />
        <TextField
          label="Correo electrónico"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={LIMITS.emailMax}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          hint={
            emailChanges
              ? "Te enviaremos un enlace para confirmar el correo nuevo. Si no lo ves, mira en la carpeta de spam."
              : user.email_verified
                ? "✓ Correo confirmado."
                : "Sin confirmar: revisa tu bandeja (también la carpeta de spam) o pide otro enlace en el aviso de arriba."
          }
          error={state.errors.email}
          required
        />
      </div>
      {(emailChanges || state.errors.current_password) && (
        <TextField
          label="Contraseña actual"
          name="current_password"
          type="password"
          autoComplete="current-password"
          maxLength={LIMITS.passwordMax}
          hint="Necesaria para cambiar el correo: es el que usarás para entrar y para recuperar la cuenta."
          error={state.errors.current_password}
        />
      )}
      <div className={styles.actions}>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}
