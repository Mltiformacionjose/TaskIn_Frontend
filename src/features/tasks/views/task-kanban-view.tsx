"use client";

import Link from "next/link";
import { useState, type DragEvent, type ReactNode } from "react";
import { Pill } from "@/components/ui/pill";
import { cn } from "@/lib/cn";
import { isOverdue } from "@/lib/dates";
import type { ListMember, TaskStatus } from "@/types/api";
import { STATUS_ORDER, TASK_STATUS } from "../status";
import { Assignees, StatusSelect } from "./task-bits";
import { cardDetail, changeStatus, taskHref, type OnChanged, type ViewProps, type ViewTask } from "./view-model";

/** Vista Kanban (WF-012): una columna por estado. Se mueve arrastrando o con el selector de cada tarjeta. */
export function TaskKanbanView({ tasks, members, showList, onChanged }: ViewProps) {
  const [dragging, setDragging] = useState<number | null>(null);
  const [over, setOver] = useState<TaskStatus | null>(null);

  const drop = (status: TaskStatus) => (e: DragEvent) => {
    e.preventDefault();
    setOver(null);
    const task = tasks.find((t) => t.id === Number(e.dataTransfer.getData("text/plain")));
    if (task) void changeStatus(task, status, onChanged);
  };

  return (
    <div>
      <p className="mb-3 text-xs text-muted">
        Arrastra una tarjeta a otra columna o usa su selector de estado para moverla.
      </p>
      <div className="relative grid grid-cols-[repeat(3,minmax(220px,1fr))] gap-4 overflow-x-auto pb-2">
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

type ColumnProps = {
  status: TaskStatus;
  count: number;
  highlighted: boolean;
  onDragOver: () => void;
  onDragLeave: () => void;
  onDrop: (e: DragEvent) => void;
  children: ReactNode;
};

function Column({ status, count, highlighted, onDragOver, onDragLeave, onDrop, children }: ColumnProps) {
  return (
    <section
      aria-label={`${TASK_STATUS[status].label}: ${count}`}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver();
      }}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn("flex min-h-40 flex-col gap-2.5 rounded-xl border bg-panel-2 p-3", highlighted ? "border-accent" : "border-line")}
    >
      <h3 className="flex items-center justify-between text-sm font-bold">
        <Pill tone={TASK_STATUS[status].tone}>{TASK_STATUS[status].label}</Pill>
        <span className="text-muted">{count}</span>
      </h3>
      <ul className="flex flex-col gap-2.5">{children}</ul>
    </section>
  );
}

type CardProps = {
  task: ViewTask;
  members?: ListMember[];
  showList?: boolean;
  onChanged: OnChanged;
  dragging: boolean;
  onDrag: (id: number | null) => void;
};

function Card({ task, members, showList, onChanged, dragging, onDrag }: CardProps) {
  return (
    <li
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(task.id));
        onDrag(task.id);
      }}
      onDragEnd={() => onDrag(null)}
      className={cn("cursor-grab rounded-lg border border-line bg-panel p-3", dragging && "opacity-50")}
    >
      <Link href={taskHref(task)} className="block text-sm font-semibold hover:underline">
        {task.title}
      </Link>
      <p className={cn("mt-1 text-xs", isOverdue(task.due_date, task.status) ? "text-danger-text" : "text-muted")}>
        {cardDetail(task, showList)}
      </p>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        {members ? <Assignees task={task} members={members} /> : <span />}
        <StatusSelect task={task} onChanged={onChanged} />
      </div>
    </li>
  );
}
