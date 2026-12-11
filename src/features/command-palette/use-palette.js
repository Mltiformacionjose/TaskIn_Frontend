"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getLists } from "@/services/lists";
import { search } from "@/services/search";
/** @import { ListSummary, SearchResult } from "@/types/api" */

/** Evento para abrir la paleta desde un botón (barra lateral, navegación móvil). */
export const OPEN_PALETTE_EVENT = "taskin:open-palette";

/** Se ha abierto alguna vez (paso de los primeros pasos del Inicio). En este navegador. */
export const PALETTE_USED_KEY = "taskin-palette-used";

const SEARCH_DELAY_MS = 200;

/**
 * Abrir y cerrar la paleta (Ctrl+K o ⌘K, también mientras se escribe en un campo, o el evento
 * OPEN_PALETTE_EVENT), el texto escrito, las listas y la búsqueda en la API con una pequeña espera.
 */
export function usePalette() {
  const dialogRef = useRef(/** @type {HTMLDialogElement | null} */ (null));
  const [open, setOpen] = useState(false);
  const [query, setQueryState] = useState("");
  const [lists, setLists] = useState(/** @type {ListSummary[]} */ ([]));
  const [results, setResults] = useState(/** @type {SearchResult | null} */ (null));
  const [active, setActive] = useState(0);

  const show = useCallback(() => {
    setQueryState("");
    setResults(null);
    setActive(0);
    setOpen(true);
    dialogRef.current?.showModal();
    try {
      localStorage.setItem(PALETTE_USED_KEY, "1");
    } catch {
      // Sin localStorage: no pasa nada.
    }
    getLists()
      .then(setLists)
      .catch(() => setLists([]));
  }, []);

  const close = useCallback(() => dialogRef.current?.close(), []);

  useEffect(() => {
    /** @param {KeyboardEvent} event */
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialogRef.current?.open) close();
        else if (!document.querySelector("dialog[open]")) show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, show);
    };
  }, [show, close]);

  const trimmed = query.trim();
  useEffect(() => {
    if (!open || trimmed.length === 0) return;
    let current = true;
    const timer = window.setTimeout(() => {
      search(trimmed.slice(0, 100))
        .then((r) => current && setResults(r))
        .catch(() => current && setResults({ lists: [], tasks: [] }));
    }, SEARCH_DELAY_MS);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [open, trimmed]);

  /**
   * Cambia el texto: vuelve a la primera opción y, si queda vacío, olvida la búsqueda anterior.
   *
   * @param {string} value
   */
  const setQuery = (value) => {
    setQueryState(value);
    setActive(0);
    if (value.trim().length === 0) setResults(null);
  };

  return { dialogRef, open, setOpen, close, query, trimmed, setQuery, lists, results, active, setActive };
}
