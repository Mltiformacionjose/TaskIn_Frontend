/** @import { Dashboard, Stats, StatsQuery } from "@/types/api" */
import { request } from "./http";

/**
 * GET /dashboard — RF-26, RF-37, RF-38.
 *
 * @returns {Promise<Dashboard>}
 */
export function getDashboard() {
  return request("/dashboard");
}

/**
 * GET /dashboard/stats — RF-39: periodo (por defecto 8 semanas), lista y alcance.
 *
 * @param {StatsQuery} [query]
 * @returns {Promise<Stats>}
 */
export function getStats(query = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value !== undefined && value !== "") params.set(key, String(value));
  const qs = params.toString();
  return request(`/dashboard/stats${qs ? `?${qs}` : ""}`);
}
