import Link from "next/link";
import { cn } from "@/lib/cn";
import shared from "@/styles/shared.module.css";
import styles from "./site-footer.module.css";

/**
 * Enlaces a los términos de uso y a la accesibilidad (2026-12-01). Contacto y soporte, más adelante.
 *
 * @param {{ className?: string }} props
 */
export function LegalLinks({ className }) {
  return (
    <nav aria-label="Información legal" className={cn(styles.legalLinks, className)}>
      <Link href="/terminos" className={shared.link}>
        Términos de uso
      </Link>
      <Link href="/accesibilidad" className={shared.link}>
        Accesibilidad
      </Link>
    </nav>
  );
}

/** Pie de las páginas públicas (portada y páginas informativas). */
export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        <p>© 2026 TaskIn · Proyecto académico</p>
        <LegalLinks />
      </div>
    </footer>
  );
}
