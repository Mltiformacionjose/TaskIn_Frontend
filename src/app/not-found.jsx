/** @import { Metadata } from "next" */
import Link from "next/link";
import { AuthCard } from "@/features/auth/auth-card";
import shared from "@/styles/shared.module.css";
import styles from "./not-found.module.css";

/** @type {Metadata} */
export const metadata = { title: "Página no encontrada · TaskIn" };

/** 404 de toda la aplicación: una dirección que no existe. */
export default function NotFound() {
  return (
    <main id="contenido" tabIndex={-1} className={styles.main}>
      <AuthCard
        eyebrow="Error 404"
        title="Página no encontrada"
        description="La dirección no existe o ha cambiado."
        footer={
          <Link href="/" className={shared.link}>
            Volver al inicio
          </Link>
        }
        note="Si llegaste aquí desde un enlace de TaskIn, puede que la lista o la tarea ya no exista."
      >
        <p className={styles.message}>Comprueba la dirección o vuelve a tu espacio personal.</p>
      </AuthCard>
    </main>
  );
}
