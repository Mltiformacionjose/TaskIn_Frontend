import Link from "next/link";
import { cn } from "@/lib/cn";

const LINK = "text-accent-text underline underline-offset-2 hover:decoration-2";

/** Enlaces a los términos de uso y a la accesibilidad (2026-12-01). Contacto y soporte, más adelante. */
export function LegalLinks({ className }: { className?: string }) {
  return (
    <nav aria-label="Información legal" className={cn("flex flex-wrap items-center gap-x-4 gap-y-1", className)}>
      <Link href="/terminos" className={LINK}>
        Términos de uso
      </Link>
      <Link href="/accesibilidad" className={LINK}>
        Accesibilidad
      </Link>
    </nav>
  );
}

/** Pie de las páginas públicas (portada y páginas informativas). */
export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted sm:px-6">
        <p>© 2026 TaskIn · Proyecto académico</p>
        <LegalLinks />
      </div>
    </footer>
  );
}
