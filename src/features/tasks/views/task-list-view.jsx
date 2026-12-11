import Link from "next/link";
/** @import { ListMember } from "@/types/api" */
import { Assignees, DueDate, StatusSelect } from "./task-bits";
import { taskHref } from "./view-model";
/** @import { OnChanged, ViewProps, ViewTask } from "./view-model" */
import styles from "./task-list-view.module.css";

/**
 * Vista Lista (WF-003): una tabla con una fila por tarea.
 *
 * @param {ViewProps} props
 */
export function TaskListView({ tasks, members, showList, onChanged }) {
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

/** @param {{ children: string }} props */
function Heading({ children }) {
  return (
    <th scope="col" className={styles.headCell}>
      {children}
    </th>
  );
}

/**
 * @typedef {Object} RowProps
 * @property {ViewTask} task
 * @property {ListMember[]} [members]
 * @property {boolean} [showList]
 * @property {OnChanged} onChanged
 */

/** @param {RowProps} props */
function TaskRow({ task, members, showList, onChanged }) {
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
