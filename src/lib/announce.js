/** Mensajes solo para lectores de pantalla (2026-12-03): los lee `Announcer` sin mover el foco. */
export const ANNOUNCE_EVENT = "taskin:announce";

/**
 * @param {string} message
 * @returns {void}
 */
export function announce(message) {
  window.dispatchEvent(new CustomEvent(ANNOUNCE_EVENT, { detail: message }));
}

const FOCUS_WAIT_MS = 2000;

/**
 * Tras un cambio, la fila puede moverse a otra sección o desaparecer y el foco se pierde (vuelve al
 * principio de la página). Si ocurre, lo devuelve al elemento `id`, o al contenido si ya no existe.
 *
 * @param {string} id
 * @returns {void}
 */
export function keepFocus(id) {
  const started = Date.now();
  const timer = window.setInterval(() => {
    const active = document.activeElement;
    const lost = active === null || active === document.body;
    if (!lost && active.id !== id) return window.clearInterval(timer); // la persona ya está en otro sitio
    const expired = Date.now() - started > FOCUS_WAIT_MS;
    if (lost) {
      const target = document.getElementById(id) ?? (expired ? document.getElementById("contenido") : null);
      target?.focus();
    }
    if (expired) window.clearInterval(timer);
  }, 50);
}
