"use client";

import { useState } from "react";
import { useSession } from "@/features/auth/session-provider";
import { resendVerification } from "@/services/auth";
import { errorMessage } from "@/services/errors";
import styles from "./verify-email-banner.module.css";

/**
 * RF-06: aviso mientras el correo no esté verificado. No bloquea nada; permite
 * pedir otro enlace (el anterior deja de valer).
 */
export function VerifyEmailBanner() {
  const { user } = useSession();
  const [message, setMessage] = useState(/** @type {{ ok: boolean; text: string } | null} */ (null));
  const [pending, setPending] = useState(false);

  if (user.email_verified) return null;

  const resend = async () => {
    setPending(true);
    setMessage(null);
    try {
      await resendVerification();
      setMessage({ ok: true, text: `Te hemos enviado un enlace nuevo a ${user.email}. Si no lo ves en unos minutos, mira en la carpeta de spam.` });
    } catch (error) {
      setMessage({ ok: false, text: errorMessage(error) });
    } finally {
      setPending(false);
    }
  };

  return (
    <section
      aria-label="Correo sin confirmar"
      className={styles.banner}
    >
      <p className={styles.text}>
        Confirma tu correo <strong className={styles.email}>{user.email}</strong> con el enlace que te enviamos.
        {message && (
          <span role={message.ok ? "status" : "alert"} className={message.ok ? styles.hint : styles.error}>
            {message.text}
          </span>
        )}
      </p>
      <button
        type="button"
        onClick={resend}
        disabled={pending}
        className={styles.resend}
      >
        {pending ? "Enviando…" : "Reenviar enlace"}
      </button>
    </section>
  );
}
