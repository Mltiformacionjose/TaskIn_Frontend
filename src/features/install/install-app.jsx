"use client";

import { Button } from "@/components/ui/button";
import { useInstall } from "@/hooks/use-install";
/** @import { InstallState } from "@/hooks/use-install" */
import styles from "./install-app.module.css";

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
      className={styles.sidebarButton}
    >
      <span aria-hidden="true" className={styles.icon}>
        ⤓
      </span>
      Instalar TaskIn
    </button>
  );
}

/** @type {Record<Exclude<InstallState, "available">, string>} */
const HOW_TO = {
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
    <div className={styles.setting}>
      <div className={styles.settingText}>
        <p className={styles.label}>Acceso directo</p>
        <p className={styles.hint}>
          {state === "available"
            ? "Instala TaskIn para abrirla desde el escritorio, el menú Inicio o la pantalla de inicio, en su propia ventana."
            : HOW_TO[state]}
        </p>
      </div>
      {state === "available" && <Button onClick={install}>Instalar TaskIn</Button>}
    </div>
  );
}
