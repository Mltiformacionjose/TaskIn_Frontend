import { LegalLinks } from "@/components/layout/site-footer";
import styles from "./layout.module.css";

/** Fondo de las pantallas sin sesión (acceso, registro, recuperación), con los enlaces legales debajo. */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <main id="contenido" tabIndex={-1} className={styles.main}>
      {children}
      <LegalLinks className={styles.legalLinks} />
    </main>
  );
}
