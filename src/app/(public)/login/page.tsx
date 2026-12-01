import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/features/auth/auth-card";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = { title: "Iniciar sesión · TaskIn" };

/** WF-007 Acceso. */
export default function LoginPage() {
  return (
    <AuthCard
      eyebrow="Bienvenido de nuevo"
      title="Inicia sesión"
      description="Accede a tus tareas y listas desde un mismo lugar."
      footer={
        <>
          ¿Todavía no tienes cuenta?{" "}
          <Link href="/register" className="text-accent-text underline underline-offset-2 hover:decoration-2">
            Crear una cuenta
          </Link>
        </>
      }
      note={
        <>
          Al continuar aceptas los{" "}
          <Link href="/terminos" className="text-accent-text underline underline-offset-2 hover:decoration-2">
            términos de uso
          </Link>{" "}
          de TaskIn.
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
