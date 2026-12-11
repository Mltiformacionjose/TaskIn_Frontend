import { localIso } from "@/lib/dates";
/** @import { MyTask } from "@/types/api" */

const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/**
 * «Jueves, 11 de diciembre».
 *
 * @returns {string}
 */
export function longToday(date = new Date()) {
  const text = `${WEEKDAYS.at(date.getDay())}, ${date.getDate()} de ${MONTHS.at(date.getMonth())}`;
  return text.replace(/^./, (c) => c.toUpperCase());
}

/**
 * @typedef {Object} TodayGroups
 * @property {MyTask[]} overdue
 * @property {MyTask[]} forToday
 * @property {MyTask[]} ongoing En progreso, sin fecha o con fecha futura.
 * @property {MyTask[]} doneToday
 */

/**
 * Reparte mis tareas en las secciones de «Hoy». `today` es `AAAA-MM-DD`.
 *
 * @param {MyTask[]} tasks
 * @param {string} today
 * @returns {TodayGroups}
 */
export function groupToday(tasks, today) {
  const pending = tasks.filter((t) => t.status !== "done");
  return {
    overdue: pending.filter((t) => t.due_date !== null && t.due_date < today),
    forToday: pending.filter((t) => t.due_date === today),
    ongoing: pending.filter((t) => t.status === "in_progress" && (t.due_date === null || t.due_date > today)),
    // completed_at es un instante: se compara su fecha local.
    doneToday: tasks.filter((t) => t.status === "done" && t.completed_at && localIso(new Date(t.completed_at)) === today),
  };
}

/**
 * Porcentaje de lo previsto para hoy que ya está hecho.
 *
 * @param {number} doneToday
 * @param {number} planned
 * @returns {number}
 */
export function dayProgress(doneToday, planned) {
  return planned === 0 ? 0 : Math.round((doneToday / planned) * 100);
}
