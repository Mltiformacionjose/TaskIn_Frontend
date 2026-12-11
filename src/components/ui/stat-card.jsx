import { cn } from "@/lib/cn";
import styles from "./stat-card.module.css";

/**
 * @typedef {Object} StatCardProps
 * @property {string} label
 * @property {string | number} value
 * @property {string} hint
 * @property {"danger"} [tone] Con «danger», la cifra se pinta en rojo si es mayor que cero (p. ej. vencidas).
 */

/**
 * Tarjeta con una cifra destacada: totales del Inicio, del detalle de lista y de Estadísticas.
 *
 * @param {StatCardProps} props
 */
export function StatCard({ label, value, hint, tone }) {
  const alert = tone === "danger" && Number(value) > 0;
  return (
    <div className={styles.card}>
      <p className={styles.label}>{label}</p>
      <p className={cn(styles.value, alert && styles.danger)}>{value}</p>
      <p className={styles.hint}>{hint}</p>
    </div>
  );
}
