"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addMonths, dayIso, groupByDate, MONTH_NAMES, monthOf, monthWeeks, WEEKDAY_NAMES, type MonthCursor } from "@/lib/calendar";
import { cn } from "@/lib/cn";
import { isOverdue, todayIso } from "@/lib/dates";
import { taskHref, type ViewProps, type ViewTask } from "./view-model";
import styles from "./task-calendar-view.module.css";

/** Vista Calendario (WF-011): las tareas con fecha en su día del mes; las demás, debajo. */
export function TaskCalendarView({ tasks, showList }: ViewProps) {
  const today = todayIso();
  const [cursor, setCursor] = useState<MonthCursor>(() => monthOf(today));
  const byDate = groupByDate(tasks);
  const title = `${MONTH_NAMES.at(cursor.month)} ${cursor.year}`;

  return (
    <div>
      <div className={styles.header}>
        <h3 className={styles.title} aria-live="polite">
          {title}
        </h3>
        <MonthNav
          onPrevious={() => setCursor((c) => addMonths(c, -1))}
          onToday={() => setCursor(monthOf(today))}
          onNext={() => setCursor((c) => addMonths(c, 1))}
        />
      </div>
      <p className={styles.hint}>Los días muestran las tareas con fecha de vencimiento.</p>
      <div className={styles.scroller}>
        <table className={styles.calendar} aria-label={`Calendario de ${title}`}>
          <thead>
            <tr>
              {WEEKDAY_NAMES.map((d) => (
                <th key={d.short} scope="col" className={styles.weekday}>
                  <span aria-hidden="true">{d.short}</span>
                  <span className="sr-only">{d.full}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthWeeks(cursor.year, cursor.month).map((week, w) => (
              <tr key={w}>
                {week.map((day, d) => {
                  const date = day ? dayIso(cursor.year, cursor.month, day) : null;
                  return (
                    <DayCell
                      key={d}
                      day={day}
                      isToday={date === today}
                      tasks={date ? (byDate.get(date) ?? []) : []}
                      today={today}
                      showList={showList}
                    />
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <UndatedTasks tasks={tasks.filter((t) => !t.due_date)} />
    </div>
  );
}

function MonthNav({ onPrevious, onToday, onNext }: { onPrevious: () => void; onToday: () => void; onNext: () => void }) {
  return (
    <div className={styles.monthNav}>
      <Button variant="ghost" onClick={onPrevious} aria-label="Mes anterior">
        ←
      </Button>
      <Button variant="ghost" onClick={onToday}>
        Hoy
      </Button>
      <Button variant="ghost" onClick={onNext} aria-label="Mes siguiente">
        →
      </Button>
    </div>
  );
}

type DayCellProps = { day: number | null; isToday: boolean; tasks: ViewTask[]; today: string; showList?: boolean };

/** Un día del mes con sus tareas. `day` es null en los huecos de otro mes. */
function DayCell({ day, isToday, tasks, today, showList }: DayCellProps) {
  return (
    <td className={cn(styles.day, !day && styles.otherMonth, isToday && styles.today)}>
      {day && (
        <>
          <span className={cn(styles.dayNumber, isToday ? styles.todayNumber : styles.otherNumber)}>
            {day}
            {isToday && <span className="sr-only"> (hoy)</span>}
          </span>
          <ul className={styles.dayTasks}>
            {tasks.map((task) => (
              <li key={task.id}>
                <DayTask task={task} today={today} showList={showList} />
              </li>
            ))}
          </ul>
        </>
      )}
    </td>
  );
}

function DayTask({ task, today, showList }: { task: ViewTask; today: string; showList?: boolean }) {
  const overdue = isOverdue(task.due_date, task.status, today);
  const done = task.status === "done";
  return (
    <Link
      href={taskHref(task)}
      title={showList && task.list_name ? `${task.title} · ${task.list_name}` : task.title}
      className={cn(
        styles.task,
        done ? styles.taskDone : overdue ? styles.taskOverdue : styles.taskTodo,
      )}
    >
      {task.title}
      {/* Lo que se ve por el color o el tachado, también en texto (WCAG 1.4.1). */}
      <span className="sr-only">{done ? " (hecha)" : overdue ? " (vencida)" : ""}</span>
    </Link>
  );
}

function UndatedTasks({ tasks }: { tasks: ViewTask[] }) {
  return (
    <p className={styles.undatedHint}>
      {tasks.length === 0 ? (
        "Todas las tareas tienen fecha de vencimiento."
      ) : (
        <>
          Sin fecha de vencimiento:{" "}
          {tasks.map((task, i) => (
            <span key={task.id}>
              {i > 0 && " · "}
              <Link href={taskHref(task)} className={styles.undatedLink}>
                {task.title}
              </Link>
            </span>
          ))}
          . Siguen disponibles en las vistas Lista y Kanban.
        </>
      )}
    </p>
  );
}
