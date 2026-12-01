import type { SearchResult } from "@/types/api";
import { request } from "./http";

/** GET /search?q= — listas y tareas (de mis listas) cuyo nombre contiene `q` (paleta Ctrl+K). */
export function search(q: string): Promise<SearchResult> {
  return request<SearchResult>(`/search?q=${encodeURIComponent(q)}`);
}
