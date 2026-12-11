import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import styles from "./badge.module.css";

export type BadgeTone = "accent" | "warning";

const tones: Record<BadgeTone, string> = {
  accent: styles.accent,
  warning: styles.warning,
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
};

/** Etiqueta corta en mayúsculas: tipo de lista, rol, invitación pendiente… */
export function Badge({ tone = "accent", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        styles.badge,
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
