/** @import { HTMLAttributes, ReactNode } from "react" */
import { cn } from "@/lib/cn";
import styles from "./panel.module.css";

/**
 * @typedef {Object} PanelOwnProps
 * @property {ReactNode} [title] Título del panel (encabezado de nivel 2).
 * @property {ReactNode} [description]
 * @property {ReactNode} [actions] Controles alineados a la derecha del encabezado.
 */

/** @typedef {Omit<HTMLAttributes<HTMLElement>, "title"> & PanelOwnProps} PanelProps */

/**
 * Contenedor con borde y fondo de panel, con encabezado opcional.
 *
 * @param {PanelProps} props
 */
export function Panel({ title, description, actions, className, children, ...props }) {
  const hasHeader = title || description || actions;
  return (
    <section className={cn(styles.panel, className)} {...props}>
      {hasHeader && (
        <header className={styles.header}>
          <div>
            {title && <h2 className={styles.title}>{title}</h2>}
            {description && <p className={styles.description}>{description}</p>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}
