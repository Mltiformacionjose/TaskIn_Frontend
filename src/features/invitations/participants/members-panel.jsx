"use client";

import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Panel } from "@/components/ui/panel";
import { Pill } from "@/components/ui/pill";
import { plural } from "@/features/lists/list-summary";
import { removeMember } from "@/services/invitations";
import { transferList } from "@/services/lists";
/** @import { ListMember, TaskList } from "@/types/api" */
import styles from "./members-panel.module.css";

/** @typedef {(action: () => Promise<void>) => Promise<void>} Run */

/**
 * @typedef {Object} MembersPanelProps
 * @property {TaskList} list
 * @property {ListMember[]} members
 * @property {number} currentUserId
 * @property {Run} run
 */

/**
 * Participantes actuales, con «Hacer propietario» y «Expulsar» para quien no es el propietario.
 *
 * @param {MembersPanelProps} props
 */
export function MembersPanel({ list, members, currentUserId, run }) {
  return (
    <Panel title="Participantes actuales" actions={<span className={styles.count}>{plural(members.length, "persona")}</span>}>
      <ul className={styles.list}>
        {members.map((m) => (
          <li key={m.user_id} className={styles.item}>
            <Avatar name={m.username} className={styles.avatar} />
            <span className={styles.name}>
              {m.username}
              {m.user_id === currentUserId && <span className={styles.role}> · Tú</span>}
            </span>
            <Pill>{m.is_owner ? "Propietario" : "Participante"}</Pill>
            {!m.is_owner && <TransferButton list={list} member={m} />}
            {!m.is_owner && <RemoveButton list={list} member={m} run={run} />}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** @param {{ list: TaskList; member: ListMember }} props */
function TransferButton({ list, member }) {
  const router = useRouter();
  return (
    <ConfirmButton
      label="Hacer propietario"
      variant="secondary"
     
      title={`¿Transferir «${list.name}» a ${member.username}?`}
      confirmLabel="Transferir"
      pendingLabel="Transfiriendo…"
      onConfirm={async () => {
        await transferList(list.id, member.user_id);
        router.push(`/lists/${list.id}`);
      }}
    >
      {member.username} pasará a ser el propietario: gestionará los participantes y podrá eliminar la
      lista. Tú seguirás como participante y podrás abandonarla.
    </ConfirmButton>
  );
}

/** @param {{ list: TaskList; member: ListMember; run: Run }} props */
function RemoveButton({ list, member, run }) {
  return (
    <ConfirmButton
      label="Expulsar"
     
      title={`¿Expulsar a ${member.username}?`}
      confirmLabel="Expulsar"
      pendingLabel="Expulsando…"
      onConfirm={() => run(() => removeMember(list.id, member.user_id))}
    >
      Perderá el acceso a «{list.name}» y dejará de ser responsable de sus tareas. Las tareas se
      quedan en la lista. Podrás volver a invitarle.
    </ConfirmButton>
  );
}
