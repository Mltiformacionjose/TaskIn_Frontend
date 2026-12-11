/** @import { Id, Notification } from "@/types/api" */
import { request } from "./http";

/**
 * GET /notifications — RF-33. Últimos 30 días; crea antes los avisos de vencimiento que falten.
 *
 * @returns {Promise<Notification[]>}
 */
export function getNotifications() {
  return request("/notifications");
}

/**
 * PATCH /notifications/{notification_id} — marcar como leído o no leído.
 *
 * @param {Id} notificationId
 * @param {boolean} read
 * @returns {Promise<Notification>}
 */
export function markNotification(notificationId, read) {
  return request(`/notifications/${notificationId}`, { method: "PATCH", body: { read } });
}
