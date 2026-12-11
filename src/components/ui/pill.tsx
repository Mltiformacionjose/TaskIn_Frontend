import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import styles from "./pill.module.css";

export type PillTone = "info" | "progress" | "success" | "danger";

const dots: Record<PillTone, string> = {
  info: styles.info,
  progress: styles.progress,
  success: styles.success,
  danger: styles.danger,
};

type PillProps = HTMLAttributes<HTMLSpanElement> & {
  /** Color del punto. Sin `tone` se muestra una píldora sin punto. */
  tone?: PillTone;
};

/**
 * Píldora con punto de color. El significado se comunica siempre con texto
 * además del color (NEX-DOC-007 §21): quien la use debe incluir la etiqueta.
 */
export function Pill({ tone, className, children, ...props }: PillProps) {
  return (
    <span
      className={cn(
        styles.pill,
        className,
      )}
      {...props}
    >
      {tone && <span aria-hidden="true" className={cn(styles.dot, dots[tone])} />}
      {children}
    </span>
  );
}
