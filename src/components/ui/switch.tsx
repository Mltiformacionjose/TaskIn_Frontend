import { cn } from "@/lib/cn";

type SwitchProps = {
  /** Base de los id del título y la ayuda (`{id}-label`, `{id}-hint`). */
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
};

/** Interruptor con título y ayuda (rol `switch` de WAI-ARIA). */
export function Switch({ id, label, hint, checked, disabled, onToggle }: SwitchProps) {
  return (
    <div className="flex items-start justify-between gap-5">
      <div>
        <p id={`${id}-label`} className="text-sm font-semibold">
          {label}
        </p>
        <p id={`${id}-hint`} className="mt-1 text-xs leading-normal text-muted">
          {hint}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-hint`}
        disabled={disabled}
        onClick={onToggle}
        className={cn(
          "relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors disabled:opacity-60",
          checked ? "bg-accent" : "bg-chip",
        )}
      >
        <span aria-hidden="true" className={cn("absolute top-1 h-5 w-5 rounded-full bg-fg transition-all", checked ? "left-6" : "left-1")} />
      </button>
    </div>
  );
}
