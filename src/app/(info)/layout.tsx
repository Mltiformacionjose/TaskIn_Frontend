import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { buttonClasses } from "@/components/ui/button";

/** Páginas informativas (términos de uso, accesibilidad): se leen con o sin sesión. */
export default function InfoLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="text-lg font-extrabold tracking-[0.04em]">
            TASKIN
          </Link>
          <Link href="/" className={buttonClasses("ghost")}>
            Volver a TaskIn
          </Link>
        </div>
      </header>
      <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">{children}</main>
      <SiteFooter />
    </div>
  );
}
