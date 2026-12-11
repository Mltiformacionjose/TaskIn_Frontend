import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./panel.module.css";

type PanelProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  /** Título del panel (encabezado de nivel 2). */
  title?: ReactNode;
  description?: ReactNode;
  /** Controles alineados a la derecha del encabezado. */
  actions?: ReactNode;
};

/** Contenedor con borde y fondo de panel, con encabezado opcional. */
export function Panel({ title, description, actions, className, children, ...props }: PanelProps) {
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
