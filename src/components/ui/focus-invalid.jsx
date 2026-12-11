"use client";

import { useEffect, useRef } from "react";

/**
 * Dentro de un formulario: tras un envío con errores, lleva el foco al primer campo que falla.
 *
 * @param {{ errors: object }} props
 */
export function FocusInvalid({ errors }) {
  const ref = useRef(/** @type {HTMLSpanElement | null} */ (null));
  useEffect(() => {
    if (Object.keys(errors).length === 0) return;
    /** @type {HTMLElement | null} */ (ref.current?.closest("form")?.querySelector("[aria-invalid='true']"))?.focus();
  }, [errors]);
  return <span ref={ref} hidden />;
}
