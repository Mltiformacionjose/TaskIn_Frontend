"use client";

import { useEffect } from "react";

/**
 * Título de la pestaña con el nombre real (WCAG 2.4.2): es lo primero que lee un lector de pantalla.
 *
 * @param {string | null} title
 * @returns {void}
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    if (title) document.title = `${title} · TaskIn`;
  }, [title]);
}
