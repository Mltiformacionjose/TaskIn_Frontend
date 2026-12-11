/** @import { HTMLAttributes } from "react" */
import { cn } from "@/lib/cn";
import styles from "./badge.module.css";

/** @typedef {"accent" | "warning"} BadgeTone */

/** @type {Record<BadgeTone, string>} */
const tones = {
  accent: styles.accent,
  warning: styles.warning,
};

/** @typedef {HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }} BadgeProps */

/**
 * Etiqueta corta en mayúsculas: tipo de lista, rol, invitación pendiente…
 *
 * @param {BadgeProps} props
 */
export function Badge({ tone = "accent", className, ...props }) {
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
