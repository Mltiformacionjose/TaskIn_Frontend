/** @import { ReactNode } from "react" */
import styles from "./page-header.module.css";

/**
 * @typedef {Object} PageHeaderProps
 * @property {ReactNode} [eyebrow] Migas de pan o antetítulo, encima del título.
 * @property {string} title
 * @property {ReactNode} [description]
 * @property {ReactNode} [actions] Botones o etiquetas a la derecha.
 */

/**
 * Encabezado de las pantallas con sesión.
 *
 * @param {PageHeaderProps} props
 */
export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    // Si los botones no caben junto al título, bajan a la línea siguiente en vez de estrecharlo.
    <header className={styles.header}>
      <div className={styles.heading}>
        {eyebrow && (
          <div className={styles.eyebrow}>{eyebrow}</div>
        )}
        <h1 className={styles.title}>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {actions}
    </header>
  );
}
