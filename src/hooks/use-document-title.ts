"use client";

import { useEffect } from "react";

/** Título de la pestaña con el nombre real (WCAG 2.4.2): es lo primero que lee un lector de pantalla. */
export function useDocumentTitle(title: string | null): void {
  useEffect(() => {
    if (title) document.title = `${title} · TaskIn`;
  }, [title]);
}
