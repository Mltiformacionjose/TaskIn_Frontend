"use client";

import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Panel } from "@/components/ui/panel";
import { Pill } from "@/components/ui/pill";
import { plural } from "@/features/lists/list-summary";
import { removeMember } from "@/services/invitations";
import { transferList } from "@/services/lists";
import type { ListMember, TaskList } from "@/types/api";

type Run = (action: () => Promise<void>) => Promise<void>;

type MembersPanelProps = { list: TaskList; members: ListMember[]; currentUserId: number; run: Run };

/** Participantes actuales, con «Hacer propietario» y «Expulsar» para quien no es el propietario. */
export function MembersPanel({ list, members, currentUserId, run }: MembersPanelProps) {
  return (
    <Panel title="Participantes actuales" actions={<span className="text-sm text-muted">{plural(members.length, "persona")}</span>}>
      <ul className="flex flex-col">
        {members.map((m) => (
          <li key={m.user_id} className="flex flex-wrap items-center gap-3 border-b border-line py-3 last:border-b-0">
            <Avatar name={m.username} className="h-9 w-9" />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">
              {m.username}
              {m.user_id === currentUserId && <span className="font-normal text-muted"> · Tú</span>}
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

function TransferButton({ list, member }: { list: TaskList; member: ListMember }) {
  const router = useRouter();
  return (
    <ConfirmButton
      label="Hacer propietario"
      variant="secondary"
      className="px-3 py-2"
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

function RemoveButton({ list, member, run }: { list: TaskList; member: ListMember; run: Run }) {
  return (
    <ConfirmButton
      label="Expulsar"
      className="px-3 py-2"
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
