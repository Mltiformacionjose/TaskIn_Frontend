import type { ReactNode } from "react";
import styles from "./info-page.module.css";

/** Cabecera común de las páginas informativas, con el aviso de que son orientativas. */
export function InfoPage({ title, updated, intro, children }: { title: string; updated: string; intro: ReactNode; children: ReactNode }) {
  return (
    <article className={styles.article}>
      <p className={styles.eyebrow}>Información</p>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.updated}>Última actualización: {updated}</p>
      <div className={styles.notice}>{intro}</div>
      <div className={styles.body}>
        {children}
      </div>
    </article>
  );
}
