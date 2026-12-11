import { cn } from "@/lib/cn";
import styles from "./avatar.module.css";

/** Las dos primeras letras del nombre, en mayúsculas: «ana» → «AN». */
export function initials(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

/** Círculo con las iniciales. Es decorativo: el nombre ya aparece al lado en texto. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(styles.avatar, className)}
    >
      {initials(name)}
    </span>
  );
}
