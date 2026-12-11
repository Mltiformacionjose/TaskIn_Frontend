/**
 * Identificadores de la dirección (/lists/:listId, /tasks/:taskId). Mismo rango
 * que el backend (app/core/ids.py): enteros de 1 a 2 147 483 647.
 */
export const MAX_ID = 2_147_483_647;

/**
 * El número, o null si el texto no es un identificador válido («abc», «0», «-1», «1e9», demasiado grande).
 *
 * @param {string} value
 * @returns {number | null}
 */
export function parseRouteId(value) {
  if (!/^[1-9]\d{0,9}$/.test(value)) return null;
  const id = Number(value);
  return id <= MAX_ID ? id : null;
}
