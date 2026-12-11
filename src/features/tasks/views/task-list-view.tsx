import Link from "next/link";
import type { ListMember } from "@/types/api";
import { Assignees, DueDate, StatusSelect } from "./task-bits";
import { taskHref, type OnChanged, type ViewProps, type ViewTask } from "./view-model";
import styles from "./task-list-view.module.css";

/** Vista Lista (WF-003): una tabla con una fila por tarea. */
export function TaskListView({ tasks, members, showList, onChanged }: ViewProps) {
  return (
    <div className={styles.scroller}>
      <table className={styles.table}>
        <thead className={styles.head}>
          <tr className={styles.headRow}>
            <Heading>TAREA</Heading>
            {showList && <Heading>LISTA</Heading>}
            {members && <Heading>RESPONSABLES</Heading>}
            <Heading>VENCE</Heading>
            <Heading>ESTADO</Heading>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} members={members} showList={showList} onChanged={onChanged} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <th scope="col" className={styles.headCell}>
      {children}
    </th>
  );
}

type RowProps = { task: ViewTask; members?: ListMember[]; showList?: boolean; onChanged: OnChanged };

function TaskRow({ task, members, showList, onChanged }: RowProps) {
  return (
    <tr className={styles.row}>
      <td className={styles.cell}>
        <Link href={taskHref(task)} className={styles.titleLink}>
          {task.title}
        </Link>
      </td>
      {showList && <td className={styles.mutedCell}>{task.list_name}</td>}
      {members && (
        <td className={styles.cell}>
          <Assignees task={task} members={members} />
        </td>
      )}
      <td className={styles.nowrapCell}>
        <DueDate task={task} />
      </td>
      <td className={styles.lastCell}>
        <StatusSelect task={task} onChanged={onChanged} />
      </td>
    </tr>
  );
}
