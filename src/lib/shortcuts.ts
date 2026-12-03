/**
 * Atajos de una sola tecla (n, g, /, ?): se pueden desactivar (WCAG 2.1.4) porque chocan con los de
 * los lectores de pantalla y con el control por voz. Se guarda en este navegador, como el tema.
 */
const KEY = "taskin-shortcuts";

export function shortcutsEnabled(): boolean {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function saveShortcutsEnabled(enabled: boolean): void {
  try {
    if (enabled) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "off");
  } catch {
    // Sin localStorage: se queda como estaba.
  }
}
