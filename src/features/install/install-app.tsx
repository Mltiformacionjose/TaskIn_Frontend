"use client";

import { Button } from "@/components/ui/button";
import { useInstall, type InstallState } from "@/hooks/use-install";

/**
 * Paso 4: barra lateral. Solo aparece cuando el navegador deja instalar con un clic
 * (Chrome, Edge); en los demás casos las instrucciones están en Ajustes → Aplicación.
 */
export function InstallSidebarButton() {
  const { state, install } = useInstall();
  if (state !== "available") return null;
  return (
    <button
      type="button"
      onClick={install}
      className="ml-1 flex cursor-pointer items-center gap-1.5 rounded-[9px] px-2 py-2 text-sm whitespace-nowrap text-accent-text hover:bg-accent-tint lg:mt-2 lg:ml-0 lg:w-full lg:gap-[13px] lg:px-[13px]"
    >
      <span aria-hidden="true" className="w-[18px] text-center">
        ⤓
      </span>
      Instalar TaskIn
    </button>
  );
}

const HOW_TO: Record<Exclude<InstallState, "available">, string> = {
  installed: "Ya estás usando TaskIn como aplicación en este dispositivo.",
  ios: "En Safari, toca Compartir y elige «Añadir a pantalla de inicio».",
  safari: "En Safari, abre el menú Archivo y elige «Añadir al Dock».",
  menu: "Si ya la instalaste, la tienes en el escritorio o el menú Inicio. Si no, usa el icono de instalar de la barra de direcciones o el menú del navegador → «Instalar TaskIn».",
  unsupported: "Este navegador no instala aplicaciones web. Ábrela en Chrome, Edge o Safari para instalarla.",
};

/** Paso 4: Ajustes → Aplicación. Acceso directo con el icono de TaskIn en su propia ventana. */
export function InstallSetting() {
  const { state, install } = useInstall();
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <p className="text-sm font-semibold">Acceso directo</p>
        <p className="mt-1 text-xs leading-normal text-muted">
          {state === "available"
            ? "Instala TaskIn para abrirla desde el escritorio, el menú Inicio o la pantalla de inicio, en su propia ventana."
            : HOW_TO[state]}
        </p>
      </div>
      {state === "available" && <Button onClick={install}>Instalar TaskIn</Button>}
    </div>
  );
}
