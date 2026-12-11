import { formatShortDate } from "@/lib/dates";
/** @import { WeekStats } from "@/types/api" */
import { ACTIONS_COLOR, labelStep, OPEN_COLOR } from "../stats-model";
import { AxisText, ChartFrame, ChartTable } from "./chart-parts";

const WIDTH = 640;
const HEIGHT = 150;
const LEFT = 24;
const TOP = 12;
const ACTIONS_HEIGHT = 36;
// La banda de acciones va aparte, con su propia escala: si se pegara al eje de pendientes,
// su máximo quedaría junto al «0» y parecería el mismo eje.
const BASE = HEIGHT + 44 + ACTIONS_HEIGHT;

/**
 * RF-40: tareas pendientes al acabar cada semana (línea) y acciones del historial por semana
 * (barras finas abajo). Los datos también van en una tabla.
 *
 * @param {{ weeks: WeekStats[] }} props
 */
export function EvolutionChart({ weeks }) {
  const maxOpen = Math.max(1, ...weeks.map((w) => w.open));
  const maxActions = Math.max(1, ...weeks.map((w) => w.actions));
  const slot = (WIDTH - LEFT) / Math.max(weeks.length, 1);
  const every = labelStep(weeks.length);
  /** @param {number} i */
  const x = (i) => LEFT + i * slot + slot / 2;
  /** @param {number} open */
  const y = (open) => HEIGHT - (open / maxOpen) * (HEIGHT - TOP);
  const points = weeks.map((w, i) => `${x(i)},${y(w.open)}`).join(" ");

  return (
    <>
      <ChartFrame label="Gráfico de tareas pendientes y acciones por semana" viewBox={`0 0 ${WIDTH} ${BASE + 20}`}>
        <line x1={LEFT} x2={WIDTH} y1={TOP} y2={TOP} stroke="var(--line)" strokeDasharray="3 4" />
        <AxisText x={LEFT - 6} y={TOP + 4}>{maxOpen}</AxisText>
        <AxisText x={LEFT - 6} y={HEIGHT + 4}>0</AxisText>
        <line x1={LEFT} x2={WIDTH} y1={HEIGHT} y2={HEIGHT} stroke="var(--line)" />
        <polyline points={points} fill="none" stroke={OPEN_COLOR} strokeWidth="2.5" strokeLinejoin="round" />
        {weeks.map((w, i) => {
          const bar = (w.actions / maxActions) * ACTIONS_HEIGHT;
          const week = formatShortDate(w.week_start);
          return (
            <g key={w.week_start}>
              <circle cx={x(i)} cy={y(w.open)} r="4" fill={OPEN_COLOR}>
                <title>{`Semana del ${week}: ${w.open} pendientes`}</title>
              </circle>
              <rect
                x={x(i) - Math.min(8, slot * 0.2)}
                y={BASE - bar}
                width={Math.min(16, slot * 0.4)}
                height={bar}
                rx="2"
                fill={ACTIONS_COLOR}
                opacity="0.6"
              >
                <title>{`Semana del ${week}: ${w.actions} acciones`}</title>
              </rect>
              {i % every === 0 && (
                <AxisText x={x(i)} y={BASE + 16} anchor="middle">
                  {week}
                </AxisText>
              )}
            </g>
          );
        })}
        <line x1={LEFT} x2={WIDTH} y1={BASE} y2={BASE} stroke="var(--line)" />
        <line x1={LEFT} x2={WIDTH} y1={BASE - ACTIONS_HEIGHT} y2={BASE - ACTIONS_HEIGHT} stroke="var(--line)" strokeDasharray="3 4" />
        <AxisText x={LEFT - 6} y={BASE - ACTIONS_HEIGHT + 4}>{maxActions}</AxisText>
      </ChartFrame>
      <ChartTable
        caption="Tareas pendientes y acciones por semana"
        weeks={weeks}
        columns={[
          { header: "Pendientes al acabar", value: (w) => w.open },
          { header: "Acciones", value: (w) => w.actions },
        ]}
      />
    </>
  );
}
