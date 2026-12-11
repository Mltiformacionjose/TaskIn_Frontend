import { cn } from "@/lib/cn";
import styles from "./switch.module.css";

/**
 * @typedef {Object} SwitchProps
 * @property {string} id Base de los id del título y la ayuda (`{id}-label`, `{id}-hint`).
 * @property {string} label
 * @property {string} hint
 * @property {boolean} checked
 * @property {boolean} [disabled]
 * @property {() => void} onToggle
 */

/**
 * Interruptor con título y ayuda (rol `switch` de WAI-ARIA).
 *
 * @param {SwitchProps} props
 */
export function Switch({ id, label, hint, checked, disabled, onToggle }) {
  return (
    <div className={styles.row}>
      <div>
        <p id={`${id}-label`} className={styles.label}>
          {label}
        </p>
        <p id={`${id}-hint`} className={styles.hint}>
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
          styles.switch,
          checked ? styles.on : styles.off,
        )}
      >
        <span aria-hidden="true" className={cn(styles.thumb, checked ? styles.thumbOn : styles.thumbOff)} />
      </button>
    </div>
  );
}
