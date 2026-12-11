"use client";

import { useState } from "react";
import { useLoad } from "@/hooks/use-load";
import { errorMessage } from "@/services/errors";
import { cancelInvitation, getListInvitations } from "@/services/invitations";
import { getList, getMembers } from "@/services/lists";
/** @import { Invitation, ListMember, TaskList } from "@/types/api" */

/**
 * @typedef {Object} ParticipantsData
 * @property {TaskList} list
 * @property {ListMember[]} members
 * @property {Invitation[]} pending
 */

/**
 * Solo el propietario de una lista compartida gestiona participantes.
 *
 * @param {TaskList} list
 * @param {number} userId
 * @returns {boolean}
 */
export function canManageParticipants(list, userId) {
  return list.list_type === "shared" && list.owner_id === userId;
}

/**
 * Lista, miembros e invitaciones pendientes, y las acciones que recargan después.
 *
 * @param {number} listId
 * @param {number} userId
 */
export function useParticipants(listId, userId) {
  const [actionError, setActionError] = useState(/** @type {string | null} */ (null));
  const { load, reload } = useLoad(async () => {
    const [list, members] = await Promise.all([getList(listId), getMembers(listId)]);
    // Las invitaciones solo las puede ver el propietario de una lista compartida (403 para el resto).
    const pending = canManageParticipants(list, userId) ? await getListInvitations(listId) : [];
    return { list, members, pending };
  }, listId);

  /**
   * Ejecuta una acción y recarga. Si falla, el error lo muestra quien la llamó (el diálogo de confirmar).
   *
   * @param {() => Promise<void>} action
   */
  const run = async (action) => {
    setActionError(null);
    await action();
    reload();
  };

  /** @param {Invitation} invitation */
  const cancel = (invitation) =>
    run(() => cancelInvitation(listId, invitation.id)).catch((e) => setActionError(errorMessage(e)));

  return { load, reload, actionError, run, cancel };
}
