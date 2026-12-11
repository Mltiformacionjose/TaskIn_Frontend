import Link from "next/link";
import type { ListMember } from "@/types/api";
import { Assignees, DueDate, StatusSelect } from "./task-bits";
import { taskHref, type OnChanged, type ViewProps, type ViewTask } from "./view-model";

/** Vista Lista (WF-003): una tabla con una fila por tarea. */
export function TaskListView({ tasks, members, showList, onChanged }: ViewProps) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="text-xs text-muted">
          <tr className="border-b border-line text-left">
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
    <th scope="col" className="pb-2.5 font-normal">
      {children}
    </th>
  );
}

type RowProps = { task: ViewTask; members?: ListMember[]; showList?: boolean; onChanged: OnChanged };

function TaskRow({ task, members, showList, onChanged }: RowProps) {
  return (
    <tr className="border-b border-line last:border-b-0">
      <td className="py-3 pr-3">
        <Link href={taskHref(task)} className="font-semibold hover:underline">
          {task.title}
        </Link>
      </td>
      {showList && <td className="py-3 pr-3 text-muted">{task.list_name}</td>}
      {members && (
        <td className="py-3 pr-3">
          <Assignees task={task} members={members} />
        </td>
      )}
      <td className="py-3 pr-3 whitespace-nowrap">
        <DueDate task={task} />
      </td>
      <td className="py-3">
        <StatusSelect task={task} onChanged={onChanged} />
      </td>
    </tr>
  );
}
