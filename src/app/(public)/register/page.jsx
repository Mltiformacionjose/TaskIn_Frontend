/** @import { Metadata } from "next" */
import Link from "next/link";
import { AuthCard } from "@/features/auth/auth-card";
import { RegisterForm } from "@/features/auth/register-form";
import shared from "@/styles/shared.module.css";

/** @type {Metadata} */
export const metadata = { title: "Crear cuenta · TaskIn" };

/** WF-008 Registro. */
export default function RegisterPage() {
  return (
    <AuthCard
      eyebrow="Empieza a organizarte"
      title="Crea tu cuenta"
      description="Regístrate para gestionar tus tareas y colaborar con otras personas."
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className={shared.link}>
            Iniciar sesión
          </Link>
        </>
      }
      note={
        <>
          Al registrarte aceptas los{" "}
          <Link href="/terminos" className={shared.link}>
            términos de uso
          </Link>{" "}
          de TaskIn.
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}
