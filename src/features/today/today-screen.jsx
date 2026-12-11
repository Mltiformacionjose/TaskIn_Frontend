"use client";

import { PageHeader } from "@/components/layout/page-header";
import { LoadState } from "@/components/ui/load-state";
import { todayIso } from "@/lib/dates";
/** @import { MyTask, TaskStatus } from "@/types/api" */
import { QuickAddForm } from "./quick-add-form";
import { groupToday, longToday } from "./today-model";
import { DaySummary, NothingToday, TodaySection } from "./today-panels";
import { useToday } from "./use-today";
/** @import { TodayData } from "./use-today" */
import styles from "./today-screen.module.css";

/**
 * Vista «Hoy» (2026-12-01): mis tareas vencidas, para hoy y en curso, más lo completado hoy. Se
 * completan con un clic (con «Deshacer») y se añaden escribiendo. Esta pantalla solo compone:
 * datos y acciones en `useToday`, reparto en `today-model.js` y cada bloque en `today-panels.jsx`.
 */
export function TodayScreen() {
  const { load, reload, setStatus } = useToday();
  return (
    <>
      <PageHeader eyebrow="Tu día" title="Hoy" description={`${longToday()}. Lo que toca hoy y lo que se ha retrasado.`} />
      {load.status === "ready" ? (
        <TodayContent {...load.data} reload={reload} setStatus={setStatus} />
      ) : (
        <LoadState load={load} loading="Cargando tu día…" onRetry={reload} />
      )}
    </>
  );
}

/**
 * @typedef {TodayData & { reload: () => void; setStatus: (task: MyTask, status: TaskStatus) => void }} ContentProps
 */

/** @param {ContentProps} props */
function TodayContent({ tasks, lists, reload, setStatus }) {
  const { overdue, forToday, ongoing, doneToday } = groupToday(tasks, todayIso());
  const nothing = overdue.length + forToday.length + ongoing.length === 0;
  return (
    <div className={styles.layout}>
      <aside className={styles.summary}>
        <DaySummary
          overdue={overdue.length}
          forToday={forToday.length}
          doneToday={doneToday.length}
          planned={forToday.length + doneToday.length}
        />
      </aside>
      <div className={styles.main}>
        <QuickAddForm lists={lists} onCreated={reload} />
        {nothing && <NothingToday doneSomething={doneToday.length > 0} />}
        <TodaySection title="Vencidas" tasks={overdue} tone="danger" onStatus={setStatus} />
        <TodaySection title="Para hoy" tasks={forToday} onStatus={setStatus} />
        <TodaySection title="En curso" tasks={ongoing} onStatus={setStatus} />
        <TodaySection title="Completadas hoy" tasks={doneToday} onStatus={setStatus} />
      </div>
    </div>
  );
}
