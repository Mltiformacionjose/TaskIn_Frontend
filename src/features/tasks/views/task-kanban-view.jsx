"use client";

import Link from "next/link";
import { useState } from "react";
/** @import { DragEvent, ReactNode } from "react" */
import { Pill } from "@/components/ui/pill";
import { cn } from "@/lib/cn";
import { isOverdue } from "@/lib/dates";
/** @import { ListMember, TaskStatus } from "@/types/api" */
import { STATUS_ORDER, TASK_STATUS } from "../status";
import { Assignees, StatusSelect } from "./task-bits";
import { cardDetail, changeStatus, taskHref } from "./view-model";
/** @import { OnChanged, ViewProps, ViewTask } from "./view-model" */
import styles from "./task-kanban-view.module.css";

/**
 * Vista Kanban (WF-012): una columna por estado. Se mueve arrastrando o con el selector de cada tarjeta.
 *
 * @param {ViewProps} props
 */
export function TaskKanbanView({ tasks, members, showList, onChanged }) {
  const [dragging, setDragging] = useState(/** @type {number | null} */ (null));
  const [over, setOver] = useState(/** @type {TaskStatus | null} */ (null));

  /** @param {TaskStatus} status */
  const drop = (status) => (/** @type {DragEvent} */ e) => {
    e.preventDefault();
    setOver(null);
    const task = tasks.find((t) => t.id === Number(e.dataTransfer.getData("text/plain")));
    if (task) void changeStatus(task, status, onChanged);
  };

  return (
    <div>
      <p className={styles.hint}>
        Arrastra una tarjeta a otra columna o usa su selector de estado para moverla.
      </p>
      <div className={styles.board}>
        {STATUS_ORDER.map((status) => {
          const column = tasks.filter((t) => t.status === status);
          return (
            <Column
              key={status}
              status={status}
              count={column.length}
              highlighted={over === status && dragging !== null}
              onDragOver={() => setOver(status)}
              onDragLeave={() => setOver(null)}
              onDrop={drop(status)}
            >
              {column.map((task) => (
                <Card
                  key={task.id}
                  task={task}
                  members={members}
                  showList={showList}
                  onChanged={onChanged}
                  dragging={dragging === task.id}
                  onDrag={setDragging}
                />
              ))}
            </Column>
          );
        })}
      </div>
    </div>
  );
}

/**
 * @typedef {Object} ColumnProps
 * @property {TaskStatus} status
 * @property {number} count
 * @property {boolean} highlighted
 * @property {() => void} onDragOver
 * @property {() => void} onDragLeave
 * @property {(e: DragEvent) => void} onDrop
 * @property {ReactNode} children
 */

/** @param {ColumnProps} props */
function Column({ status, count, highlighted, onDragOver, onDragLeave, onDrop, children }) {
  return (
    <section
      aria-label={`${TASK_STATUS[status].label}: ${count}`}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver();
      }}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(styles.column, highlighted ? styles.columnActive : styles.columnIdle)}
    >
      <h3 className={styles.columnTitle}>
        <Pill tone={TASK_STATUS[status].tone}>{TASK_STATUS[status].label}</Pill>
        <span className={styles.muted}>{count}</span>
      </h3>
      <ul className={styles.cards}>{children}</ul>
    </section>
  );
}

/**
 * @typedef {Object} CardProps
 * @property {ViewTask} task
 * @property {ListMember[]} [members]
 * @property {boolean} [showList]
 * @property {OnChanged} onChanged
 * @property {boolean} dragging
 * @property {(id: number | null) => void} onDrag
 */

/** @param {CardProps} props */
function Card({ task, members, showList, onChanged, dragging, onDrag }) {
  return (
    <li
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(task.id));
        onDrag(task.id);
      }}
      onDragEnd={() => onDrag(null)}
      className={cn(styles.card, dragging && styles.dragging)}
    >
      <Link href={taskHref(task)} className={styles.cardLink}>
        {task.title}
      </Link>
      <p className={cn(styles.due, isOverdue(task.due_date, task.status) ? styles.overdue : styles.muted)}>
        {cardDetail(task, showList)}
      </p>
      <div className={styles.cardFooter}>
        {members ? <Assignees task={task} members={members} /> : <span />}
        <StatusSelect task={task} onChanged={onChanged} />
      </div>
    </li>
  );
}
