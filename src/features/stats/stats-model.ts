import { localIso, todayIso } from "@/lib/dates";
import type { MyTasksScope, TaskStatus } from "@/types/api";

export type Period = "4" | "8" | "12" | "26" | "custom";

export type DateRange = { start: string; end: string };

export const PERIODS: { value: Period; label: string }[] = [
  { value: "4", label: "4 semanas" },
  { value: "8", label: "8 semanas" },
  { value: "12", label: "12 semanas" },
  { value: "26", label: "6 meses" },
  { value: "custom", label: "Personalizado" },
];

export const SCOPES: { value: MyTasksScope; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "created", label: "Creadas por mí" },
  { value: "assigned", label: "Asignadas a mí" },
];

/** Colores de los gráficos: variables de `globals.css`, así cambian con el tema. */
export const STATUS_COLOR: Record<TaskStatus, string> = {
  todo: "var(--info)",
  in_progress: "var(--progress)",
  done: "var(--success)",
};
export const CREATED_COLOR = "var(--info)";
export const COMPLETED_COLOR = "var(--success)";
export const OPEN_COLOR = "var(--progress)";
export const ACTIONS_COLOR = "var(--muted)";

/** Inicio de un periodo de `weeks` semanas que acaba hoy (incluido). */
export function weeksAgo(weeks: number, today = new Date()): string {
  const d = new Date(today);
  d.setDate(d.getDate() - (weeks * 7 - 1));
  return localIso(d);
}

/** Fechas del periodo elegido: las escritas a mano o las últimas N semanas hasta hoy. */
export function periodRange(period: Period, custom: DateRange): DateRange {
  return period === "custom" ? custom : { start: weeksAgo(Number(period)), end: todayIso() };
}

/** «75 %», o «—» si no hay dato. */
export function percent(rate: number | null): string {
  return rate === null ? "—" : `${Math.round(rate * 100)} %`;
}

/** «3 de 4 a tiempo», o el aviso de que no hubo fechas límite en el periodo. */
export function onTimeHint(onTime: number, late: number): string {
  return onTime + late ? `${onTime} de ${onTime + late} a tiempo` : "Sin fechas límite vencidas en el periodo";
}

/** Más de la mitad de lo que tenía fecha se hizo tarde o sigue sin hacer. */
export function mostlyLate(late: number, completionRate: number | null): boolean {
  return late > 0 && completionRate !== null && completionRate < 0.5;
}

/** Cuántas semanas se saltan entre etiquetas del eje para no poner más de 9. */
export function labelStep(weeks: number): number {
  return Math.ceil(weeks / 9);
}
