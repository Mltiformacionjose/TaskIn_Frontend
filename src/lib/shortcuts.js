/**
 * Atajos de una sola tecla (n, g, /, ?): se pueden desactivar (WCAG 2.1.4) porque chocan con los de
 * los lectores de pantalla y con el control por voz. Se guarda en este navegador, como el tema.
 */
const KEY = "taskin-shortcuts";

/** @returns {boolean} */
export function shortcutsEnabled() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

/**
 * @param {boolean} enabled
 * @returns {void}
 */
export function saveShortcutsEnabled(enabled) {
  try {
    if (enabled) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "off");
  } catch {
    // Sin localStorage: se queda como estaba.
  }
}
