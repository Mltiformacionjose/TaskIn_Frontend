/** @import { ReactNode } from "react" */
import styles from "./auth-card.module.css";

/**
 * @typedef {Object} AuthCardProps
 * @property {string} eyebrow
 * @property {string} title
 * @property {string} description
 * @property {ReactNode} [footer] Enlace inferior («¿Ya tienes cuenta?…»).
 * @property {ReactNode} note Texto legal o aclaración final.
 * @property {ReactNode} children
 */

/**
 * Tarjeta común de WF-007, WF-008 y WF-009.
 *
 * @param {AuthCardProps} props
 */
export function AuthCard({ eyebrow, title, description, footer, note, children }) {
  return (
    <div className={styles.card}>
      <p className={styles.brand}>TASKIN</p>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.subtitle}>{description}</p>
      {children}
      {footer && <div className={styles.footer}>{footer}</div>}
      <p className={styles.legal}>{note}</p>
    </div>
  );
}
