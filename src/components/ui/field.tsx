import { useId } from "react";
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import styles from "./field.module.css";

type FieldMeta = {
  label: string;
  /** Muestra «Opcional» junto a la etiqueta. */
  optional?: boolean;
  hint?: string;
  /** Mensaje de error de validación; se anuncia con role="alert". */
  error?: string;
};

function controlClasses(invalid: boolean, className?: string) {
  return cn(styles.control, invalid ? styles.invalid : styles.valid, className);
}

/** Estructura común: etiqueta, control, ayuda y error unidos por `id`. */
function FieldFrame({
  id,
  label,
  optional,
  hint,
  error,
  className,
  children,
}: FieldMeta & { id: string; className?: string; children: ReactNode }) {
  // Si el error repite la ayuda (p. ej. «Esta lista exige fecha límite»), se muestra una sola vez.
  const shownHint = visibleHint({ hint, error });
  return (
    <div className={cn(styles.field, className)}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {optional && <span className={styles.optional}>Opcional</span>}
      </label>
      {children}
      {shownHint && (
        <small id={`${id}-hint`} className={styles.help}>
          {shownHint}
        </small>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

function visibleHint({ hint, error }: Pick<FieldMeta, "hint" | "error">) {
  return hint && hint !== error ? hint : undefined;
}

function describedBy(id: string, meta: Pick<FieldMeta, "hint" | "error">) {
  const ids = [visibleHint(meta) && `${id}-hint`, meta.error && `${id}-error`].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

type TextFieldProps = FieldMeta & InputHTMLAttributes<HTMLInputElement>;

/** Campo de una línea (texto, correo, contraseña, fecha…). */
export function TextField({ label, optional, hint, error, className, id, ...input }: TextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldFrame id={fieldId} label={label} optional={optional} hint={hint} error={error} className={className}>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, { hint, error })}
        className={controlClasses(Boolean(error))}
        {...input}
      />
    </FieldFrame>
  );
}

type TextAreaFieldProps = FieldMeta & TextareaHTMLAttributes<HTMLTextAreaElement>;

/** Campo de varias líneas. */
export function TextAreaField({ label, optional, hint, error, className, id, ...area }: TextAreaFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldFrame id={fieldId} label={label} optional={optional} hint={hint} error={error} className={className}>
      <textarea
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, { hint, error })}
        className={controlClasses(Boolean(error), styles.textarea)}
        {...area}
      />
    </FieldFrame>
  );
}
