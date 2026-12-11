import { cn } from "@/lib/cn";

/** Las dos primeras letras del nombre, en mayúsculas: «ana» → «AN». */
export function initials(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

/** Círculo con las iniciales. Es decorativo: el nombre ya aparece al lado en texto. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full bg-chip text-xs font-bold", className)}
    >
      {initials(name)}
    </span>
  );
}
