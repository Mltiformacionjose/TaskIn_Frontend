/** @import { ReactNode } from "react" */
import { formatShortDate } from "@/lib/dates";
/** @import { WeekStats } from "@/types/api" */
import styles from "./chart-parts.module.css";

/**
 * Marco de un gráfico SVG. En móvil conserva un ancho mínimo y se desplaza para que el texto
 * siga legible; se puede enfocar para desplazarlo con el teclado (WCAG 2.1.1).
 *
 * @param {{ label: string; viewBox: string; children: ReactNode }} props
 */
export function ChartFrame({ label, viewBox, children }) {
  return (
    <div className={styles.frame} tabIndex={0} role="group" aria-label={label}>
      <svg viewBox={viewBox} aria-hidden="true" className={styles.chart}>
        {children}
      </svg>
    </div>
  );
}

/**
 * Texto pequeño del eje, en el color de las notas.
 *
 * @param {{ x: number; y: number; anchor?: "end" | "middle"; children: ReactNode }} props
 */
export function AxisText({ x, y, anchor = "end", children }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize="11" fill="var(--muted)">
      {children}
    </text>
  );
}

/**
 * @typedef {Object} Column
 * @property {string} header
 * @property {(w: WeekStats) => number} value
 */

/**
 * Los datos del gráfico en una tabla, solo para lectores de pantalla. Va dentro de un div:
 * en una <table> el overflow no recorta y la tabla ensancharía la página (zoom 400 %).
 *
 * @param {{ caption: string; weeks: WeekStats[]; columns: Column[] }} props
 */
export function ChartTable({ caption, weeks, columns }) {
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

/**
 * Leyenda de colores de un gráfico.
 *
 * @param {{ items: { label: string; color: string }[] }} props
 */
export function Legend({ items }) {
  return (
    <ul className={styles.legend}>
      {items.map((item) => (
        <li key={item.label} className={styles.legendItem}>
          <span aria-hidden="true" className={styles.swatch} style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
