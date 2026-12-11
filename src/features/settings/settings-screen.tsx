"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { useSession } from "@/features/auth/session-provider";
import { InstallSetting } from "@/features/install/install-app";
import { DeleteAccountForm } from "./delete-account-form";
import { PasswordForm } from "./password-form";
import { AppearanceSetting, NotificationSettings, ShortcutsSetting } from "./preferences";
import { ProfileForm } from "./profile-form";

/** WF-010 Ajustes (RF-02, RF-04, RF-05, RF-07, RF-27, RF-36): avisos, vencimientos, cuenta, contraseña, sesión y baja. */
export function SettingsScreen() {
  const { logout } = useSession();

  return (
    <>
      <PageHeader eyebrow="Cuenta" title="Ajustes" description="Configura tus preferencias de TaskIn." />
      <div className="grid max-w-3xl gap-5">
        <Panel title="Notificaciones" description="Controla cómo recibes avisos relacionados con tus listas y tareas.">
          <NotificationSettings />
        </Panel>
        <Panel title="Apariencia" description="Elige cómo se ve TaskIn.">
          <AppearanceSetting />
        </Panel>
        <Panel title="Accesibilidad" description="Ajustes para lectores de pantalla y control por voz.">
          <ShortcutsSetting />
        </Panel>
        <Panel title="Aplicación" description="Abre TaskIn desde un acceso directo, como cualquier otro programa.">
          <InstallSetting />
        </Panel>
        <Panel title="Cuenta" description="Tu nombre de usuario y el correo con el que entras.">
          <ProfileForm />
        </Panel>
        <Panel title="Contraseña" description="Al cambiarla se cierran tus sesiones en otros dispositivos.">
          <PasswordForm />
        </Panel>
        <Panel title="Sesión" description="Protege el acceso a tu cuenta.">
          <div className="flex items-center justify-between gap-5 border-b border-line pb-4">
            <div>
              <p className="text-sm font-semibold">Duración de sesión</p>
              <p className="mt-1 text-xs text-muted">Las sesiones caducan siete días después del inicio de sesión.</p>
            </div>
            <span className="text-sm text-muted">7 días</span>
          </div>
          <div className="flex items-center justify-between gap-5 pt-4">
            <div>
              <p className="text-sm font-semibold">Cerrar sesión</p>
              <p className="mt-1 text-xs text-muted">Finaliza la sesión en este dispositivo.</p>
            </div>
            <Button variant="secondary" onClick={logout}>
              Cerrar sesión
            </Button>
          </div>
        </Panel>
        <Panel title="Eliminar la cuenta" description="Borra tu cuenta de TaskIn de forma definitiva.">
          <DeleteAccountForm />
        </Panel>
      </div>
    </>
  );
}
