import { LegalLinks } from "@/components/layout/site-footer";

/** Fondo de las pantallas sin sesión (acceso, registro, recuperación), con los enlaces legales debajo. */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <main id="contenido" tabIndex={-1} className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[radial-gradient(circle_at_50%_20%,var(--glow)_0,var(--canvas)_52%)] px-4 py-10">
      {children}
      <LegalLinks className="justify-center text-xs text-muted" />
    </main>
  );
}
