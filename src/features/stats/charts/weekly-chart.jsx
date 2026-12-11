import { formatShortDate } from "@/lib/dates";
/** @import { WeekStats } from "@/types/api" */
import { COMPLETED_COLOR, CREATED_COLOR, labelStep } from "../stats-model";
import { AxisText, ChartFrame, ChartTable } from "./chart-parts";

// Lienzo fijo que se escala al ancho del panel; las barras se reparten en él.
const WIDTH = 640;
const HEIGHT = 180;
const LEFT = 24;
const TOP = 12;

/**
 * Barras por semana: creadas y completadas. Los datos también van en una tabla para lectores de pantalla.
 *
 * @param {{ weeks: WeekStats[] }} props
 */
export function WeeklyChart({ weeks }) {
  const max = Math.max(1, ...weeks.flatMap((w) => [w.created, w.completed]));
  const slot = (WIDTH - LEFT) / Math.max(weeks.length, 1);
  const bar = Math.min(16, slot * 0.32);
  const every = labelStep(weeks.length);
  /** @param {number} value */
  const scale = (value) => (value / max) * (HEIGHT - TOP);

  return (
    <>
      <ChartFrame label="Gráfico de tareas creadas y completadas por semana" viewBox={`0 0 ${WIDTH} ${HEIGHT + 24}`}>
        <line x1={LEFT} x2={WIDTH} y1={TOP} y2={TOP} stroke="var(--line)" strokeDasharray="3 4" />
        <AxisText x={LEFT - 6} y={TOP + 4}>{max}</AxisText>
        <AxisText x={LEFT - 6} y={HEIGHT + 4}>0</AxisText>
        <line x1={LEFT} x2={WIDTH} y1={HEIGHT} y2={HEIGHT} stroke="var(--line)" />
        {weeks.map((w, i) => {
          const x = LEFT + i * slot + (slot - bar * 2 - 3) / 2;
          const week = formatShortDate(w.week_start);
          return (
            <g key={w.week_start}>
              <rect x={x} y={HEIGHT - scale(w.created)} width={bar} height={scale(w.created)} rx="2" fill={CREATED_COLOR}>
                <title>{`Semana del ${week}: ${w.created} creadas`}</title>
              </rect>
              <rect x={x + bar + 3} y={HEIGHT - scale(w.completed)} width={bar} height={scale(w.completed)} rx="2" fill={COMPLETED_COLOR}>
                <title>{`Semana del ${week}: ${w.completed} completadas`}</title>
              </rect>
              {i % every === 0 && (
                <AxisText x={LEFT + i * slot + slot / 2} y={HEIGHT + 18} anchor="middle">
                  {week}
                </AxisText>
              )}
            </g>
          );
        })}
      </ChartFrame>
      <ChartTable
        caption="Tareas creadas y completadas por semana"
        weeks={weeks}
        columns={[
          { header: "Creadas", value: (w) => w.created },
          { header: "Completadas", value: (w) => w.completed },
        ]}
      />
    </>
  );
}
