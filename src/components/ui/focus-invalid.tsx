"use client";

import { useEffect, useRef } from "react";

/** Dentro de un formulario: tras un envío con errores, lleva el foco al primer campo que falla. */
export function FocusInvalid({ errors }: { errors: object }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (Object.keys(errors).length === 0) return;
    ref.current?.closest("form")?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
  }, [errors]);
  return <span ref={ref} hidden />;
}
