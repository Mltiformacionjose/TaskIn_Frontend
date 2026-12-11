/** @import { SearchResult } from "@/types/api" */
import { request } from "./http";

/**
 * GET /search?q= — listas y tareas (de mis listas) cuyo nombre contiene `q` (paleta Ctrl+K).
 *
 * @param {string} q
 * @returns {Promise<SearchResult>}
 */
export function search(q) {
  return request(`/search?q=${encodeURIComponent(q)}`);
}
