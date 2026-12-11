/** @import { Metadata } from "next" */
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/features/auth/auth-card";
import { VerifyEmailScreen } from "@/features/auth/verify-email-screen";
import shared from "@/styles/shared.module.css";

/** @type {Metadata} */
export const metadata = { title: "Confirmar correo · TaskIn" };

/**
 * RF-06: destino del enlace de verificación del correo.
 *
 * @param {{ searchParams: Promise<Record<string, string | string[] | undefined>> }} props
 */
export default function VerifyEmailPage({ searchParams }) {
  return (
    <AuthCard
      eyebrow="Tu cuenta"
      title="Confirmar el correo"
      description="El enlace sirve una sola vez y caduca a las 24 horas."
      footer={
        <Link href="/login" className={shared.link}>
          ← Ir al inicio de sesión
        </Link>
      }
      note="Puedes usar TaskIn mientras tanto; confirmar el correo te asegura poder recuperar la cuenta."
    >
      {/* Con Cache Components la consulta es un dato de la petición: se lee dentro de Suspense. */}
      <Suspense fallback={<p role="status" className={shared.muted}>Cargando…</p>}>
        <VerifyForm searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

/** @param {{ searchParams: Promise<Record<string, string | string[] | undefined>> }} props */
async function VerifyForm({ searchParams }) {
  const { token } = await searchParams;
  return <VerifyEmailScreen token={typeof token === "string" ? token : ""} />;
}
