import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Panel } from "@/components/ui/panel";
import { Pill } from "@/components/ui/pill";
import type { ListMember, TaskList } from "@/types/api";
import { LIST_TYPE_LABEL } from "../list-summary";
import { listRules, ownerLabel } from "./list-detail-model";

type MembersPanelProps = { list: TaskList; members: ListMember[]; currentUserId: number; canManage: boolean };

/** Quién forma parte de la lista. El propietario de una compartida tiene el enlace «Gestionar». */
export function MembersPanel({ list, members, currentUserId, canManage }: MembersPanelProps) {
  return (
    <Panel
      title="Participantes"
      actions={
        canManage && (
          <Link href={`/lists/${list.id}/participants`} className="text-sm text-accent-text underline underline-offset-2 hover:decoration-2">
            Gestionar
          </Link>
        )
      }
    >
      <ul className="flex flex-col">
        {members.map((m) => (
          <li key={m.user_id} className="flex items-center gap-2.5 border-b border-line py-2.5 last:border-b-0">
            <Avatar name={m.username} />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">
              {m.username}
              {m.user_id === currentUserId && <span className="font-normal text-muted"> · Tú</span>}
            </span>
            <Pill>{m.is_owner ? "Propietario" : "Participante"}</Pill>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** Propietario, tipo, si exige fecha y qué puede hacer cada cual. */
export function ListDetailsPanel({ list, members, currentUserId }: { list: TaskList; members: ListMember[]; currentUserId: number }) {
  return (
    <Panel title="Detalles de la lista">
      <p className="text-sm leading-relaxed text-muted">
        Propietario: {ownerLabel(members, currentUserId)}
        <br />
        Tipo: {LIST_TYPE_LABEL[list.list_type]}
        {list.due_date_required && (
          <>
            <br />
            Fecha límite obligatoria en cada tarea
          </>
        )}
      </p>
      <p className="mt-3 text-xs leading-normal text-muted">{listRules(list)}</p>
    </Panel>
  );
}
