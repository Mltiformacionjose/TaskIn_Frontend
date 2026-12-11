/** @import { HTMLAttributes } from "react" */
import { cn } from "@/lib/cn";
import styles from "./pill.module.css";

/** @typedef {"info" | "progress" | "success" | "danger"} PillTone */

/** @type {Record<PillTone, string>} */
const dots = {
  info: styles.info,
  progress: styles.progress,
  success: styles.success,
  danger: styles.danger,
};

/**
 * @typedef {Object} PillOwnProps
 * @property {PillTone} [tone] Color del punto. Sin `tone` se muestra una píldora sin punto.
 */

/** @typedef {HTMLAttributes<HTMLSpanElement> & PillOwnProps} PillProps */

/**
 * Píldora con punto de color. El significado se comunica siempre con texto
 * además del color (NEX-DOC-007 §21): quien la use debe incluir la etiqueta.
 *
 * @param {PillProps} props
 */
export function Pill({ tone, className, children, ...props }) {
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
