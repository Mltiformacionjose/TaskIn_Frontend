/** @import { Id, Invitation } from "@/types/api" */
import { request } from "./http";

/**
 * POST /lists/{list_id}/invitations — RF-11. `identifier` = correo o nombre de usuario.
 *
 * @param {Id} listId
 * @param {string} identifier
 * @returns {Promise<Invitation>}
 */
export function invite(listId, identifier) {
  return request(`/lists/${listId}/invitations`, { method: "POST", body: { identifier } });
}

/**
 * GET /lists/{list_id}/invitations — pendientes de la lista (solo el propietario, P-31).
 *
 * @param {Id} listId
 * @returns {Promise<Invitation[]>}
 */
export function getListInvitations(listId) {
  return request(`/lists/${listId}/invitations`);
}

/**
 * DELETE /lists/{list_id}/invitations/{invitation_id} — RF-12: cancelar.
 *
 * @param {Id} listId
 * @param {Id} invitationId
 * @returns {Promise<void>}
 */
export function cancelInvitation(listId, invitationId) {
  return request(`/lists/${listId}/invitations/${invitationId}`, { method: "DELETE" });
}

/**
 * DELETE /lists/{list_id}/members/{user_id} — RF-14: expulsar.
 *
 * @param {Id} listId
 * @param {Id} userId
 * @returns {Promise<void>}
 */
export function removeMember(listId, userId) {
  return request(`/lists/${listId}/members/${userId}`, { method: "DELETE" });
}

/**
 * GET /invitations — RF-11, RF-12: pendientes recibidas.
 *
 * @returns {Promise<Invitation[]>}
 */
export function getReceivedInvitations() {
  return request("/invitations");
}

/**
 * POST /invitations/{invitation_id}/accept — RF-12.
 *
 * @param {Id} invitationId
 * @returns {Promise<Invitation>}
 */
export function acceptInvitation(invitationId) {
  return request(`/invitations/${invitationId}/accept`, { method: "POST" });
}

/**
 * POST /invitations/{invitation_id}/reject — RF-12.
 *
 * @param {Id} invitationId
 * @returns {Promise<Invitation>}
 */
export function rejectInvitation(invitationId) {
  return request(`/invitations/${invitationId}/reject`, { method: "POST" });
}
