import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { buttonClasses } from "@/components/ui/button";
import styles from "./layout.module.css";

/**
 * Páginas informativas (términos de uso, accesibilidad): se leen con o sin sesión.
 *
 * @param {LayoutProps<"/">} props
 */
export default function InfoLayout({ children }) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link href="/" className={styles.brand}>
            TASKIN
          </Link>
          <Link href="/" className={buttonClasses("ghost")}>
            Volver a TaskIn
          </Link>
        </div>
      </header>
      <main id="contenido" tabIndex={-1} className={styles.main}>{children}</main>
      <SiteFooter />
    </div>
  );
}
