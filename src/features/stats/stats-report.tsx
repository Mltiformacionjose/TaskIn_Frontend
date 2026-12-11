import { Alert } from "@/components/ui/alert";
import { Panel } from "@/components/ui/panel";
import { StatCard } from "@/components/ui/stat-card";
import { formatShortDate } from "@/lib/dates";
import type { Stats } from "@/types/api";
import { ByList, Contributors, StatusBar } from "./breakdowns";
import { Legend } from "./charts/chart-parts";
import { EvolutionChart } from "./charts/evolution-chart";
import { WeeklyChart } from "./charts/weekly-chart";
import { ACTIONS_COLOR, COMPLETED_COLOR, CREATED_COLOR, mostlyLate, onTimeHint, OPEN_COLOR, percent } from "./stats-model";

/** El resultado de las estadísticas: totales, aviso, gráficos y repartos. */
export function StatsReport({ data, currentUserId }: { data: Stats; currentUserId: number }) {
  return (
    <>
      <p className="mb-4 text-sm text-muted">
        Del {formatShortDate(data.start)} al {formatShortDate(data.end)}
      </p>
      <section aria-label="Resumen del periodo" className="mb-5 grid grid-cols-2 gap-3 sm:gap-[18px] @2xl:grid-cols-4">
        <StatCard label="Creadas" value={data.created} hint="En el periodo" />
        <StatCard label="Completadas" value={data.completed} hint="En el periodo" />
        <StatCard label="Cumplimiento" value={percent(data.completion_rate)} hint={onTimeHint(data.on_time, data.late)} />
        <StatCard label="Tareas ahora" value={data.status.total} hint={`${data.status.done} hechas`} />
      </section>
      {mostlyLate(data.late, data.completion_rate) && (
        <Alert>Más de la mitad de las tareas con fecha del periodo se completaron tarde o siguen sin hacer.</Alert>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 @4xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,1fr)]">
        <Panel
          title="Evolución semanal"
          description="Tareas creadas y completadas cada semana."
          actions={<Legend items={[{ label: "Creadas", color: CREATED_COLOR }, { label: "Completadas", color: COMPLETED_COLOR }]} />}
        >
          <WeeklyChart weeks={data.weeks} />
        </Panel>
        {/* Debajo del gráfico (tableta), lado a lado: tienen poco contenido. */}
        <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-5 @2xl:grid-cols-2 @4xl:grid-cols-[minmax(0,1fr)]">
          <Panel title="Estado actual">
            <StatusBar stats={data} />
          </Panel>
          <Panel title="Por lista" description="Tareas hechas sobre el total de cada lista.">
            <ByList stats={data} />
          </Panel>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 @4xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,1fr)]">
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
