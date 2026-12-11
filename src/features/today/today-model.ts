import { localIso } from "@/lib/dates";
import type { MyTask } from "@/types/api";

const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** «Jueves, 11 de diciembre». */
export function longToday(date = new Date()): string {
  const text = `${WEEKDAYS.at(date.getDay())}, ${date.getDate()} de ${MONTHS.at(date.getMonth())}`;
  return text.replace(/^./, (c) => c.toUpperCase());
}

export type TodayGroups = {
  overdue: MyTask[];
  forToday: MyTask[];
  /** En progreso, sin fecha o con fecha futura. */
  ongoing: MyTask[];
  doneToday: MyTask[];
};

/** Reparte mis tareas en las secciones de «Hoy». `today` es `AAAA-MM-DD`. */
export function groupToday(tasks: MyTask[], today: string): TodayGroups {
  const pending = tasks.filter((t) => t.status !== "done");
  return {
    overdue: pending.filter((t) => t.due_date !== null && t.due_date < today),
    forToday: pending.filter((t) => t.due_date === today),
    ongoing: pending.filter((t) => t.status === "in_progress" && (t.due_date === null || t.due_date > today)),
    // completed_at es un instante: se compara su fecha local.
    doneToday: tasks.filter((t) => t.status === "done" && t.completed_at && localIso(new Date(t.completed_at)) === today),
  };
}

/** Porcentaje de lo previsto para hoy que ya está hecho. */
export function dayProgress(doneToday: number, planned: number): number {
  return planned === 0 ? 0 : Math.round((doneToday / planned) * 100);
}
