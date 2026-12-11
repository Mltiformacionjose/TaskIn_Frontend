import type { ReactNode } from "react";
import { formatShortDate } from "@/lib/dates";
import type { WeekStats } from "@/types/api";

/**
 * Marco de un gráfico SVG. En móvil conserva un ancho mínimo y se desplaza para que el texto
 * siga legible; se puede enfocar para desplazarlo con el teclado (WCAG 2.1.1).
 */
export function ChartFrame({ label, viewBox, children }: { label: string; viewBox: string; children: ReactNode }) {
  return (
    <div className="relative overflow-x-auto" tabIndex={0} role="group" aria-label={label}>
      <svg viewBox={viewBox} aria-hidden="true" className="h-auto w-full min-w-[560px]">
        {children}
      </svg>
    </div>
  );
}

/** Texto pequeño del eje, en el color de las notas. */
export function AxisText({ x, y, anchor = "end", children }: { x: number; y: number; anchor?: "end" | "middle"; children: ReactNode }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize="11" fill="var(--muted)">
      {children}
    </text>
  );
}

type Column = { header: string; value: (w: WeekStats) => number };

/**
 * Los datos del gráfico en una tabla, solo para lectores de pantalla. Va dentro de un div:
 * en una <table> el overflow no recorta y la tabla ensancharía la página (zoom 400 %).
 */
export function ChartTable({ caption, weeks, columns }: { caption: string; weeks: WeekStats[]; columns: Column[] }) {
  return (
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Semana del</th>
            {columns.map((c) => (
              <th key={c.header} scope="col">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((w) => (
            <tr key={w.week_start}>
              <th scope="row">{formatShortDate(w.week_start)}</th>
              {columns.map((c) => (
                <td key={c.header}>{c.value(w)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Leyenda de colores de un gráfico. */
export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-4 text-xs text-muted">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
