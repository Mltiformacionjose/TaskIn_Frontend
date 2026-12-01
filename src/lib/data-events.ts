/**
 * Aviso de «datos cambiados» (2026-12-01): cuando algo se crea fuera de la pantalla abierta (la
 * paleta Ctrl+K, la vista «Hoy»), todas las cargas montadas (`useLoad`) vuelven a pedir sus datos.
 */
export const DATA_CHANGED_EVENT = "taskin:data-changed";

export function notifyDataChanged(): void {
  window.dispatchEvent(new Event(DATA_CHANGED_EVENT));
}
