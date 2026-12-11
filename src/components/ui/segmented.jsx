import { cn } from "@/lib/cn";
import styles from "./segmented.module.css";

/**
 * @template {string} T
 * @typedef {Object} SegmentedOption
 * @property {T} value
 * @property {string} label
 * @property {string} [glyph] Glifo decorativo delante del texto (no se lee en voz alta).
 */

/**
 * @template {string} T
 * @typedef {Object} SegmentedProps
 * @property {string} label Nombre del grupo para lectores de pantalla.
 * @property {SegmentedOption<T>[]} options
 * @property {T} value
 * @property {(value: T) => void} onChange
 * @property {string} [className]
 */

/**
 * Grupo de botones donde solo uno está activo: filtros y selectores de vista
 * (Todas/Personales/Compartidas, Cuadrícula/Lista, Lista/Calendario/Kanban).
 * Cada botón indica su estado con `aria-pressed`.
 *
 * @template {string} T
 * @param {SegmentedProps<T>} props
 */
export function Segmented({ label, options, value, onChange, className }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(styles.group, className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              styles.option,
              active ? styles.selected : styles.idle,
            )}
          >
            {option.glyph && (
              <span aria-hidden="true" className={styles.glyph}>
                {option.glyph}
              </span>
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
