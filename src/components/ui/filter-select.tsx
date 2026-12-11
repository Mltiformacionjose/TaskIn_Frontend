import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import styles from "./filter-select.module.css";

/** Desplegable pequeño de los filtros (responsable, lista). Necesita `aria-label`: no lleva etiqueta visible. */
export function FilterSelect({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { "aria-label": string }) {
  return (
    <select
      className={cn(
        styles.select,
        className,
      )}
      {...props}
    />
  );
}
