import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Panel } from "@/components/ui/panel";
import { Pill } from "@/components/ui/pill";
/** @import { ListMember, TaskList } from "@/types/api" */
import { LIST_TYPE_LABEL } from "../list-summary";
import { listRules, ownerLabel } from "./list-detail-model";
import styles from "./list-side-panels.module.css";

/**
 * @typedef {Object} MembersPanelProps
 * @property {TaskList} list
 * @property {ListMember[]} members
 * @property {number} currentUserId
 * @property {boolean} canManage
 */

/**
 * Quién forma parte de la lista. El propietario de una compartida tiene el enlace «Gestionar».
 *
 * @param {MembersPanelProps} props
 */
export function MembersPanel({ list, members, currentUserId, canManage }) {
  return (
    <Panel
      title="Participantes"
      actions={
        canManage && (
          <Link href={`/lists/${list.id}/participants`} className={styles.manageLink}>
            Gestionar
          </Link>
        )
      }
    >
      <ul className={styles.list}>
        {members.map((m) => (
          <li key={m.user_id} className={styles.item}>
            <Avatar name={m.username} />
            <span className={styles.name}>
              {m.username}
              {m.user_id === currentUserId && <span className={styles.role}> · Tú</span>}
            </span>
            <Pill>{m.is_owner ? "Propietario" : "Participante"}</Pill>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/**
 * Propietario, tipo, si exige fecha y qué puede hacer cada cual.
 *
 * @param {{ list: TaskList; members: ListMember[]; currentUserId: number }} props
 */
export function ListDetailsPanel({ list, members, currentUserId }) {
  return (
    <Panel title="Detalles de la lista">
      <p className={styles.description}>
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
      <p className={styles.meta}>{listRules(list)}</p>
    </Panel>
  );
}
