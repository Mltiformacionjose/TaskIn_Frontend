import { Alert } from "@/components/ui/alert";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { formatShortDate } from "@/lib/dates";
/** @import { Stats } from "@/types/api" */
import { ByList, Contributors, StatusBar } from "./breakdowns";
import { Legend } from "./charts/chart-parts";
import { EvolutionChart } from "./charts/evolution-chart";
import { WeeklyChart } from "./charts/weekly-chart";
import { ACTIONS_COLOR, COMPLETED_COLOR, CREATED_COLOR, mostlyLate, onTimeHint, OPEN_COLOR, percent } from "./stats-model";
import styles from "./stats-report.module.css";

/**
 * El resultado de las estadísticas: totales, aviso, gráficos y repartos.
 *
 * @param {{ data: Stats; currentUserId: number }} props
 */
export function StatsReport({ data, currentUserId }) {
  return (
    <>
      <p className={styles.range}>
        Del {formatShortDate(data.start)} al {formatShortDate(data.end)}
      </p>
      <section aria-label="Resumen del periodo" className={styles.totals}>
        <StatCard label="Creadas" value={data.created} hint="En el periodo" />
        <StatCard label="Completadas" value={data.completed} hint="En el periodo" />
        <StatCard label="Cumplimiento" value={percent(data.completion_rate)} hint={onTimeHint(data.on_time, data.late)} />
        <StatCard label="Tareas ahora" value={data.status.total} hint={`${data.status.done} hechas`} />
      </section>
      {mostlyLate(data.late, data.completion_rate) && (
        <Alert>Más de la mitad de las tareas con fecha del periodo se completaron tarde o siguen sin hacer.</Alert>
      )}
      <div className={styles.mainRow}>
        <Panel
          title="Evolución semanal"
          description="Tareas creadas y completadas cada semana."
          actions={<Legend items={[{ label: "Creadas", color: CREATED_COLOR }, { label: "Completadas", color: COMPLETED_COLOR }]} />}
        >
          <WeeklyChart weeks={data.weeks} />
        </Panel>
        {/* Debajo del gráfico (tableta), lado a lado: tienen poco contenido. */}
        <div className={styles.sideColumn}>
          <Panel title="Estado actual">
            <StatusBar stats={data} />
          </Panel>
          <Panel title="Por lista" description="Tareas hechas sobre el total de cada lista.">
            <ByList stats={data} />
          </Panel>
        </div>
      </div>
      <div className={styles.bottomRow}>
        <Panel
          title="Pendientes y actividad"
          description="Tareas sin terminar al acabar cada semana y cambios hechos en tus listas."
          actions={<Legend items={[{ label: "Pendientes", color: OPEN_COLOR }, { label: "Acciones", color: ACTIONS_COLOR }]} />}
        >
          <EvolutionChart weeks={data.weeks} />
        </Panel>
        <Panel title="Quién hace más" description="Acciones en tus listas durante el periodo.">
          <Contributors people={data.contributors} currentUserId={currentUserId} />
        </Panel>
      </div>
    </>
  );
}
