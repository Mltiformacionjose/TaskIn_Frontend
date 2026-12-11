/** Utilidades puras del calendario mensual (vista Calendario, WF-011). */

export const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

/** Lunes a domingo: nombre completo (lectores de pantalla) y abreviado (pantalla). */
export const WEEKDAY_NAMES = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"].map((full) => ({
  full,
  short: full.slice(0, 3).toUpperCase(),
}));

/**
 * @typedef {Object} MonthCursor
 * @property {number} year
 * @property {number} month
 */

/**
 * Mes de una fecha `AAAA-MM-DD` (mes de 0 a 11).
 *
 * @param {string} isoDate
 * @returns {MonthCursor}
 */
export function monthOf(isoDate) {
  return { year: Number(isoDate.slice(0, 4)), month: Number(isoDate.slice(5, 7)) - 1 };
}

/**
 * El mes `delta` meses antes o después.
 *
 * @param {MonthCursor} monthCursor
 * @param {number} delta
 * @returns {MonthCursor}
 */
export function addMonths({ year, month }, delta) {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

/**
 * `AAAA-MM-DD` de un día del mes (mes de 0 a 11).
 *
 * @param {number} year
 * @param {number} month
 * @param {number} day
 * @returns {string}
 */
export function dayIso(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Semanas del mes (lunes a domingo); `null` = hueco de otro mes.
 *
 * @param {number} year
 * @param {number} month
 * @returns {(number | null)[][]}
 */
export function monthWeeks(year, month) {
  const first = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  /** @type {(number | null)[]} */
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

/**
 * Agrupa por fecha de vencimiento; las que no tienen fecha no entran.
 *
 * @template {{ due_date: string | null }} T
 * @param {T[]} items
 * @returns {Map<string, T[]>}
 */
export function groupByDate(items) {
  const byDate = /** @type {Map<string, T[]>} */ (new Map());
  for (const item of items) {
    if (item.due_date) byDate.set(item.due_date, [...(byDate.get(item.due_date) ?? []), item]);
  }
  return byDate;
}
