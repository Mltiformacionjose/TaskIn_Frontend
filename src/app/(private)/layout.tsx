import { LegalLinks } from "@/components/layout/site-footer";
import { MobileNav, MobileTopBar } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { Announcer } from "@/components/ui/announcer";
import { Celebration } from "@/components/ui/celebration";
import { ToastProvider } from "@/components/ui/toast";
import { SessionProvider } from "@/features/auth/session-provider";
import { VerifyEmailBanner } from "@/features/auth/verify-email-banner";
import { CommandPalette } from "@/features/command-palette/command-palette";
import { InboxCountsProvider } from "@/features/inbox/inbox-counts";
import { KeyboardShortcuts } from "@/features/shortcuts/keyboard-shortcuts";

/** Marco de las pantallas con sesión: barra lateral, área principal y avisos flotantes. */
export default function PrivateLayout({ children }: LayoutProps<"/">) {
  return (
    <SessionProvider>
      <InboxCountsProvider>
        <ToastProvider>
          <div className="flex min-h-screen flex-col bg-canvas lg:flex-row">
            <Sidebar />
            <MobileTopBar />
            <main id="contenido" tabIndex={-1} className="min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-[26px]">
              {/* En pantallas muy anchas, el contenido no pasa de 1440 px: filas y textos legibles.
                  @container: las pantallas reparten columnas según el ancho real del contenido, no el de la
                  ventana. Con la barra lateral, a 1024 px quedan ~700 px, lo mismo que en una tableta vertical. */}
              <div className="@container mx-auto w-full max-w-[1440px]">
                <VerifyEmailBanner />
                {children}
                <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  <p className="hidden lg:block">
                    TaskIn · Pulsa <kbd className="rounded border border-line px-1 font-semibold">?</kbd> para ver los
                    atajos de teclado.
                  </p>
                  <LegalLinks />
                </div>
              </div>
            </main>
            <MobileNav />
          </div>
          <KeyboardShortcuts />
          <CommandPalette />
          <Celebration />
          <Announcer />
        </ToastProvider>
      </InboxCountsProvider>
    </SessionProvider>
  );
}
