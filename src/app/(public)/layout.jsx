import { LegalLinks } from "@/components/layout/site-footer";
import styles from "./layout.module.css";

/**
 * Fondo de las pantallas sin sesión (acceso, registro, recuperación), con los enlaces legales debajo.
 *
 * @param {LayoutProps<"/">} props
 */
export default function PublicLayout({ children }) {
  return (
    <main id="contenido" tabIndex={-1} className={styles.main}>
      {children}
      <LegalLinks className={styles.legalLinks} />
    </main>
  );
}
