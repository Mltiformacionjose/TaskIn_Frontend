"use client";

import { useState } from "react";
import { initials } from "@/components/ui/avatar";
import { keepFocus } from "@/lib/announce";
import { formatShortDate, isOverdue } from "@/lib/dates";
import type { ListMember, Task, TaskStatus } from "@/types/api";
import { STATUS_ORDER, TASK_STATUS } from "../status";
import { changeStatus, type OnChanged } from "./view-model";
import styles from "./task-bits.module.css";

/** Iniciales de los responsables, con el nombre completo para lectores de pantalla. */
export function Assignees({ task, members }: { task: Task; members: ListMember[] }) {
  const name = (id: number) => members.find((m) => m.user_id === id)?.username ?? "?";
  if (task.assignee_ids.length === 0) return <span className={styles.muted}>Sin responsable</span>;
  return (
    <span className={styles.assignees}>
      {task.assignee_ids.map((id) => (
        <span key={id} title={name(id)} className={styles.assignee}>
          <span aria-hidden="true">{initials(name(id))}</span>
          <span className="sr-only">{name(id)}</span>
        </span>
      ))}
    </span>
  );
}

/** Selector de estado: cambia el estado sin abrir la tarea (RF-22). */
export function StatusSelect({ task, onChanged }: { task: Task; onChanged: OnChanged }) {
  const [pending, setPending] = useState(false);
  const onChange = async (status: TaskStatus) => {
    if (pending) return;
    setPending(true);
    keepFocus(`status-of-${task.id}`);
    await changeStatus(task, status, onChanged);
    setPending(false);
  };
  return (
    <select
      id={`status-of-${task.id}`}
      aria-label={`Estado de «${task.title}»`}
      value={task.status}
      // Sin `disabled`: un control desactivado pierde el foco del teclado.
      aria-busy={pending}
      onChange={(e) => onChange(e.target.value as TaskStatus)}
      className={styles.statusSelect}
    >
      {STATUS_ORDER.map((s) => (
        <option key={s} value={s}>
          {TASK_STATUS[s].label}
        </option>
      ))}
    </select>
  );
}

/** Fecha de vencimiento, en rojo y con «Vencida» si ya pasó. */
export function DueDate({ task }: { task: Task }) {
  if (!task.due_date) return <span className={styles.muted}>Sin fecha</span>;
  const overdue = isOverdue(task.due_date, task.status);
  return (
    <span className={overdue ? styles.overdue : undefined}>
      {formatShortDate(task.due_date)}
      {overdue && " · Vencida"}
    </span>
  );
}
