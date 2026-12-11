import { cn } from "@/lib/cn";
import styles from "./avatar.module.css";

/**
 * Las dos primeras letras del nombre, en mayúsculas: «ana» → «AN».
 *
 * @param {string} name
 * @returns {string}
 */
export function initials(name) {
  return name.slice(0, 2).toUpperCase();
}

/**
 * Círculo con las iniciales. Es decorativo: el nombre ya aparece al lado en texto.
 *
 * @param {{ name: string; className?: string }} props
 */
export function Avatar({ name, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(styles.avatar, className)}
    >
      {initials(name)}
    </span>
  );
}
