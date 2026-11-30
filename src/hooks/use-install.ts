"use client";

import { useCallback, useSyncExternalStore } from "react";
import { INSTALL_CHANGE_EVENT as CHANGE } from "@/lib/install";

/**
 * - `installed`: ya se está usando como aplicación (o se acaba de instalar).
 * - `available`: el navegador deja instalarla con un clic.
 * - `ios`: Safari de iPhone o iPad (Compartir → Añadir a pantalla de inicio).
 * - `safari`: Safari de Mac (Archivo → Añadir al Dock).
 * - `menu`: Chrome o Edge sin aviso (ya instalada o lo ofrece su propio menú).
 * - `unsupported`: Firefox y otros, que no instalan aplicaciones web en el escritorio.
 */
export type InstallState = "installed" | "available" | "ios" | "safari" | "menu" | "unsupported";

function readState(): InstallState {
  const slot = window.__taskinInstall;
  const standalone =
    matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone;
  if (standalone || slot?.installed) return "installed";
  if (slot?.event) return "available";
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) return "ios";
  if (/Firefox\//.test(ua)) return "unsupported";
  if (/Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\//.test(ua)) return "safari";
  if (/Chrome\/|Edg\//.test(ua)) return "menu";
  return "unsupported";
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  const media = matchMedia("(display-mode: standalone)");
  media.addEventListener("change", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    media.removeEventListener("change", onChange);
  };
}

/** En el servidor no se sabe: no se muestra el botón hasta hidratar. */
const serverState = (): InstallState => "unsupported";

export function useInstall(): { state: InstallState; install: () => Promise<void> } {
  const state = useSyncExternalStore(subscribe, readState, serverState);
  const install = useCallback(async () => {
    const slot = window.__taskinInstall;
    const event = slot?.event;
    if (!slot || !event) return;
    await event.prompt();
    await event.userChoice;
    // El aviso solo se puede usar una vez, se acepte o no.
    slot.event = null;
    window.dispatchEvent(new Event(CHANGE));
  }, []);
  return { state, install };
}
