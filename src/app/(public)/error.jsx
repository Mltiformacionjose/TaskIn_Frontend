"use client"; // Los límites de error son componentes de cliente.

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/features/auth/auth-card";
import shared from "@/styles/shared.module.css";
import styles from "./error.module.css";

/**
 * Fallo inesperado en una pantalla sin sesión (acceso, registro, recuperación).
 *
 * @param {{ error: unknown; retry: () => void }} props
 */
export default function PublicError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <AuthCard
      eyebrow="Error"
      title="Algo ha fallado"
      description="No se pudo mostrar esta pantalla."
      footer={
        <Link href="/login" className={shared.link}>
          Ir a iniciar sesión
        </Link>
      }
      note="Si el problema continúa, inténtalo de nuevo en unos minutos."
    >
      <Button className={styles.fullWidth} onClick={() => retry()}>
        Reintentar
      </Button>
    </AuthCard>
  );
}
