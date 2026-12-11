/**
 * Fechas para mostrar. `due_date` llega como `AAAA-MM-DD` (fecha sin hora):
 * se lee por partes para que la zona horaria no la mueva un día.
 */

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** @param {string} isoDate */
function parts(isoDate) {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  return { year, month, day };
}

/**
 * «14 nov 2026».
 *
 * @param {string} isoDate
 * @returns {string}
 */
export function formatDate(isoDate) {
  const { year, month, day } = parts(isoDate);
  return `${day} ${MONTHS.at(month - 1)} ${year}`;
}

/**
 * «14 nov», para listados compactos.
 *
 * @param {string} isoDate
 * @returns {string}
 */
export function formatShortDate(isoDate) {
  const { month, day } = parts(isoDate);
  return `${day} ${MONTHS.at(month - 1)}`;
}

/**
 * Fecha local de un `Date`, `AAAA-MM-DD`.
 *
 * @param {Date} d
 * @returns {string}
 */
export function localIso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Hoy en hora local, `AAAA-MM-DD`.
 *
 * @returns {string}
 */
export function todayIso() {
  return localIso(new Date());
}

/**
 * Vencida = fecha anterior a hoy y no hecha (RN-13).
 *
 * @param {string | null} dueDate
 * @param {string} status
 * @returns {boolean}
 */
export function isOverdue(dueDate, status, today = todayIso()) {
  return dueDate !== null && status !== "done" && dueDate < today;
}

/**
 * «Hace 5 minutos», «Ayer», «12 nov 2026»: momento de un aviso.
 *
 * @param {string} isoDateTime
 * @returns {string}
 */
export function formatMoment(isoDateTime, now = new Date()) {
  const then = new Date(isoDateTime);
  const minutes = Math.round((now.getTime() - then.getTime()) / 60_000);
  if (minutes < 1) return "Ahora mismo";
  if (minutes < 60) return `Hace ${minutes} ${minutes === 1 ? "minuto" : "minutos"}`;
  const hours = Math.round(minutes / 60);
  if (hours < 24 && then.getDate() === now.getDate()) return `Hace ${hours} ${hours === 1 ? "hora" : "horas"}`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (then.toDateString() === yesterday.toDateString()) return "Ayer";
  return formatLocalDate(isoDateTime);
}

/**
 * «14 nov 2026» de un instante (con hora), en la fecha local del navegador.
 *
 * @param {string} isoDateTime
 * @returns {string}
 */
export function formatLocalDate(isoDateTime) {
  return formatDate(localIso(new Date(isoDateTime)));
}
