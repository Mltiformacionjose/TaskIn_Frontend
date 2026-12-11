/** Detalle al completar una tarea (2026-12-01): lo muestra `<Celebration />` (layout con sesión). */
export const CELEBRATE_EVENT = "taskin:celebrate";

/** @returns {void} */
export function celebrate() {
  window.dispatchEvent(new Event(CELEBRATE_EVENT));
}
