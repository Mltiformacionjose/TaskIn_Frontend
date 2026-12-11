import { localIso, todayIso } from "@/lib/dates";
/** @import { MyTasksScope, TaskStatus } from "@/types/api" */

/** @typedef {"4" | "8" | "12" | "26" | "custom"} Period */

/**
 * @typedef {Object} DateRange
 * @property {string} start
 * @property {string} end
 */

/** @type {{ value: Period; label: string }[]} */
export const PERIODS = [
  { value: "4", label: "4 semanas" },
  { value: "8", label: "8 semanas" },
  { value: "12", label: "12 semanas" },
  { value: "26", label: "6 meses" },
  { value: "custom", label: "Personalizado" },
];

/** @type {{ value: MyTasksScope; label: string }[]} */
export const SCOPES = [
  { value: "all", label: "Todas" },
  { value: "created", label: "Creadas por mí" },
  { value: "assigned", label: "Asignadas a mí" },
];

/**
 * Colores de los gráficos: variables de `globals.css`, así cambian con el tema.
 *
 * @type {Record<TaskStatus, string>}
 */
export const STATUS_COLOR = {
  todo: "var(--info)",
  in_progress: "var(--progress)",
  done: "var(--success)",
};
export const CREATED_COLOR = "var(--info)";
export const COMPLETED_COLOR = "var(--success)";
export const OPEN_COLOR = "var(--progress)";
export const ACTIONS_COLOR = "var(--muted)";

/**
 * Inicio de un periodo de `weeks` semanas que acaba hoy (incluido).
 *
 * @param {number} weeks
 * @returns {string}
 */
export function weeksAgo(weeks, today = new Date()) {
  const d = new Date(today);
  d.setDate(d.getDate() - (weeks * 7 - 1));
  return localIso(d);
}

/**
 * Fechas del periodo elegido: las escritas a mano o las últimas N semanas hasta hoy.
 *
 * @param {Period} period
 * @param {DateRange} custom
 * @returns {DateRange}
 */
export function periodRange(period, custom) {
  return period === "custom" ? custom : { start: weeksAgo(Number(period)), end: todayIso() };
}

/**
 * «75 %», o «—» si no hay dato.
 *
 * @param {number | null} rate
 * @returns {string}
 */
export function percent(rate) {
  return rate === null ? "—" : `${Math.round(rate * 100)} %`;
}

/**
 * «3 de 4 a tiempo», o el aviso de que no hubo fechas límite en el periodo.
 *
 * @param {number} onTime
 * @param {number} late
 * @returns {string}
 */
export function onTimeHint(onTime, late) {
  return onTime + late ? `${onTime} de ${onTime + late} a tiempo` : "Sin fechas límite vencidas en el periodo";
}

/**
 * Más de la mitad de lo que tenía fecha se hizo tarde o sigue sin hacer.
 *
 * @param {number} late
 * @param {number | null} completionRate
 * @returns {boolean}
 */
export function mostlyLate(late, completionRate) {
  return late > 0 && completionRate !== null && completionRate < 0.5;
}

/**
 * Cuántas semanas se saltan entre etiquetas del eje para no poner más de 9.
 *
 * @param {number} weeks
 * @returns {number}
 */
export function labelStep(weeks) {
  return Math.ceil(weeks / 9);
}
