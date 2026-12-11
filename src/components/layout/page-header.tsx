import type { ReactNode } from "react";
import styles from "./page-header.module.css";

type PageHeaderProps = {
  /** Migas de pan o antetítulo, encima del título. */
  eyebrow?: ReactNode;
  title: string;
  description?: ReactNode;
  /** Botones o etiquetas a la derecha. */
  actions?: ReactNode;
};

/** Encabezado de las pantallas con sesión. */
export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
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
