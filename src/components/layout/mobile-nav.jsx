"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth/session-provider";
import { openCommandPalette } from "@/features/command-palette/command-palette";
import { useInboxCounts } from "@/features/inbox/inbox-counts";
import { InstallSidebarButton } from "@/features/install/install-app";
import { cn } from "@/lib/cn";
import { isActive, MAIN_NAV, NavLink, SETTINGS } from "./sidebar";
/** @import { NavItem } from "./sidebar" */
import styles from "./mobile-nav.module.css";

// Navegación de móvil y tableta (2026-12-03, petición del desarrollador): lo más usado, abajo, al
// alcance del pulgar; arriba, solo la búsqueda. El resto está en «Más».
/** @type {Record<string, string>} */
const TAB_LABELS = { "/": "Inicio", "/today": "Hoy", "/lists": "Listas", "/notifications": "Avisos" };
const TABS = MAIN_NAV.filter((item) => item.href in TAB_LABELS);
/** @type {NavItem[]} */
const MORE = [...MAIN_NAV.filter((item) => !(item.href in TAB_LABELS)), SETTINGS];

/** @param {{ glyph: string; label: string; count: number; active: boolean }} props */
function TabContent({ glyph, label, count, active }) {
  return (
    <>
      <span aria-hidden="true" className={cn(styles.tabIcon, active && styles.tabIconActive)}>
        {glyph}
        {count > 0 && (
          <span className={styles.tabBadge}>
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>
      <span>{label}</span>
      {count > 0 && <span className="sr-only">({count} sin revisar)</span>}
    </>
  );
}

/** Barra superior de móvil y tableta: el nombre y la búsqueda (abre la paleta). */
export function MobileTopBar() {
  return (
    <header className={styles.topBar}>
      <p className={styles.brand}>TASKIN</p>
      <button
        type="button"
        onClick={openCommandPalette}
        className={styles.searchButton}
      >
        <span aria-hidden="true">⌕</span>
        Buscar o crear
      </button>
    </header>
  );
}

/** Navegación inferior de móvil y tableta. «Más» abre el resto de pantallas y la cuenta. */
export function MobileNav() {
  const pathname = usePathname();
  const counts = useInboxCounts();
  const { user, logout } = useSession();
  const dialog = useRef(/** @type {HTMLDialogElement | null} */ (null));
  const moreActive = MORE.some((item) => isActive(pathname, item.href));

  // Al cambiar de pantalla (también con «atrás») o pasar a escritorio, el menú «Más» se cierra.
  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onChange = () => desktop.matches && dialog.current?.close();
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <nav
        data-mobile-nav
        aria-label="Principal"
        className={styles.nav}
      >
        <ul className={styles.tabs}>
          {TABS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(styles.tab, active ? styles.tabActive : styles.tabIdle)}
                >
                  <TabContent
                    glyph={item.glyph}
                    label={TAB_LABELS[item.href]}
                    count={item.counter === "unread" ? counts.unread : 0}
                    active={active}
                  />
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => dialog.current?.showModal()}
              className={cn(styles.tab, moreActive ? styles.tabActive : styles.tabIdle)}
            >
              <TabContent glyph="⋯" label="Más" count={counts.invitations} active={moreActive} />
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={dialog}
        aria-label="Más opciones"
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
        className={styles.sheet}
      >
        <div className={styles.sheetBody}>
          <div className={styles.sheetHeader}>
            <div className={styles.person}>
              <strong className={styles.personName}>{user.username}</strong>
              <small className={styles.personEmail}>{user.email}</small>
            </div>
            <Button variant="secondary" onClick={() => dialog.current?.close()}>
              Cerrar
            </Button>
          </div>
          {/* Pulsar la pantalla en la que ya se está no cambia la ruta: se cierra aquí. */}
          <nav aria-label="Más pantallas" className={styles.sheetNav} onClick={() => dialog.current?.close()}>
            {MORE.map((item) => (
              <NavLink key={item.href} item={item} pathname={pathname} />
            ))}
          </nav>
          <div className={styles.sheetFooter}>
            <InstallSidebarButton />
            <button
              type="button"
              onClick={logout}
              className={styles.logout}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
