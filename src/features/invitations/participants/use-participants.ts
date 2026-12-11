"use client";

import { useState } from "react";
import { useLoad } from "@/hooks/use-load";
import { errorMessage } from "@/services/errors";
import { cancelInvitation, getListInvitations } from "@/services/invitations";
import { getList, getMembers } from "@/services/lists";
import type { Invitation, ListMember, TaskList } from "@/types/api";

export type ParticipantsData = { list: TaskList; members: ListMember[]; pending: Invitation[] };

/** Solo el propietario de una lista compartida gestiona participantes. */
export function canManageParticipants(list: TaskList, userId: number): boolean {
  return list.list_type === "shared" && list.owner_id === userId;
}

/** Lista, miembros e invitaciones pendientes, y las acciones que recargan después. */
export function useParticipants(listId: number, userId: number) {
  const [actionError, setActionError] = useState<string | null>(null);
  const { load, reload } = useLoad<ParticipantsData>(async () => {
    const [list, members] = await Promise.all([getList(listId), getMembers(listId)]);
    // Las invitaciones solo las puede ver el propietario de una lista compartida (403 para el resto).
    const pending = canManageParticipants(list, userId) ? await getListInvitations(listId) : [];
    return { list, members, pending };
  }, listId);

  /** Ejecuta una acción y recarga. Si falla, el error lo muestra quien la llamó (el diálogo de confirmar). */
  const run = async (action: () => Promise<void>) => {
    setActionError(null);
    await action();
    reload();
  };

  const cancel = (invitation: Invitation) =>
    run(() => cancelInvitation(listId, invitation.id)).catch((e: unknown) => setActionError(errorMessage(e)));

  return { load, reload, actionError, run, cancel };
}
