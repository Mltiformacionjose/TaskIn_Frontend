import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Desplegable pequeño de los filtros (responsable, lista). Necesita `aria-label`: no lleva etiqueta visible. */
export function FilterSelect({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { "aria-label": string }) {
  return (
    <select
      className={cn(
        "rounded-[9px] border border-line bg-panel-2 px-2.5 py-2 text-xs text-fg outline-none focus-visible:border-accent",
        className,
      )}
      {...props}
    />
  );
}
