import { useId } from "react";
/** @import { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react" */
import { cn } from "@/lib/cn";
import styles from "./field.module.css";

/**
 * @typedef {Object} FieldMeta
 * @property {string} label
 * @property {boolean} [optional] Muestra «Opcional» junto a la etiqueta.
 * @property {string} [hint]
 * @property {string} [error] Mensaje de error de validación; se anuncia con role="alert".
 */

/**
 * @param {boolean} invalid
 * @param {string} [className]
 */
function controlClasses(invalid, className) {
  return cn(styles.control, invalid ? styles.invalid : styles.valid, className);
}

/**
 * Estructura común: etiqueta, control, ayuda y error unidos por `id`.
 *
 * @param {FieldMeta & { id: string; className?: string; children: ReactNode }} props
 */
function FieldFrame({
  id,
  label,
  optional,
  hint,
  error,
  className,
  children,
}) {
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

/** @param {Pick<FieldMeta, "hint" | "error">} pick */
function visibleHint({ hint, error }) {
  return hint && hint !== error ? hint : undefined;
}

/**
 * @param {string} id
 * @param {Pick<FieldMeta, "hint" | "error">} meta
 */
function describedBy(id, meta) {
  const ids = [visibleHint(meta) && `${id}-hint`, meta.error && `${id}-error`].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

/** @typedef {FieldMeta & InputHTMLAttributes<HTMLInputElement>} TextFieldProps */

/**
 * Campo de una línea (texto, correo, contraseña, fecha…).
 *
 * @param {TextFieldProps} props
 */
export function TextField({ label, optional, hint, error, className, id, ...input }) {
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

/** @typedef {FieldMeta & TextareaHTMLAttributes<HTMLTextAreaElement>} TextAreaFieldProps */

/**
 * Campo de varias líneas.
 *
 * @param {TextAreaFieldProps} props
 */
export function TextAreaField({ label, optional, hint, error, className, id, ...area }) {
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
