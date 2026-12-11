import type { ReactNode } from "react";
import styles from "./auth-card.module.css";

type AuthCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  /** Enlace inferior («¿Ya tienes cuenta?…»). */
  footer?: ReactNode;
  /** Texto legal o aclaración final. */
  note: ReactNode;
  children: ReactNode;
};

/** Tarjeta común de WF-007, WF-008 y WF-009. */
export function AuthCard({ eyebrow, title, description, footer, note, children }: AuthCardProps) {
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
