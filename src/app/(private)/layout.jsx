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
import styles from "./layout.module.css";

/**
 * Marco de las pantallas con sesión: barra lateral, área principal y avisos flotantes.
 *
 * @param {LayoutProps<"/">} props
 */
export default function PrivateLayout({ children }) {
  return (
    <SessionProvider>
      <InboxCountsProvider>
        <ToastProvider>
          <div className={styles.shell}>
            <Sidebar />
            <MobileTopBar />
            <main id="contenido" tabIndex={-1} className={styles.main}>
              {/* En pantallas muy anchas, el contenido no pasa de 1440 px: filas y textos legibles.
                  @container: las pantallas reparten columnas según el ancho real del contenido, no el de la
                  ventana. Con la barra lateral, a 1024 px quedan ~700 px, lo mismo que en una tableta vertical. */}
              <div className={styles.content}>
                <VerifyEmailBanner />
                {children}
                <div className={styles.tips}>
                  <p className={styles.desktopTip}>
                    TaskIn · Pulsa <kbd className={styles.kbd}>?</kbd> para ver los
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
