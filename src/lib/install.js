/**
 * Paso 4 (2026-11-27): botón «Instalar TaskIn» para tener un acceso directo en el escritorio,
 * el menú Inicio o la pantalla de inicio del móvil, con el icono de la aplicación (manifest.js).
 *
 * Chrome y Edge avisan de que la página se puede instalar con el evento `beforeinstallprompt`,
 * una sola vez por carga y muy pronto. Por eso lo recoge un script en línea de <head>
 * (app/layout.jsx), antes de React: así no se pierde aunque se entre por /login y se llegue
 * a Ajustes navegando. Safari y Firefox no tienen ese evento: se explica cómo hacerlo a mano.
 */
export const INSTALL_CHANGE_EVENT = "taskin-install-change";

/**
 * @typedef {Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }} PromptEvent
 */
/**
 * @typedef {Object} InstallSlot
 * @property {PromptEvent | null} event
 * @property {boolean} installed
 */

/** Debe ser autocontenido: se ejecuta tal cual en <head>. */
export const INSTALL_SCRIPT = `(function(){var s=window.__taskinInstall={event:null,installed:false};function c(){window.dispatchEvent(new Event("${INSTALL_CHANGE_EVENT}"))}addEventListener("beforeinstallprompt",function(e){e.preventDefault();s.event=e;c()});addEventListener("appinstalled",function(){s.event=null;s.installed=true;c()})})()`;

/**
 * Lo que dejó el script de <head>; `undefined` si aún no se ha ejecutado.
 *
 * @returns {InstallSlot | undefined}
 */
export function installSlot() {
  return /** @type {Window & { __taskinInstall?: InstallSlot }} */ (window).__taskinInstall;
}
