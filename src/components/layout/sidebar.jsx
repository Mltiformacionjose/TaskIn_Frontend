"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/features/auth/session-provider";
import { useInboxCounts } from "@/features/inbox/inbox-counts";
import { openCommandPalette } from "@/features/command-palette/command-palette";
import { InstallSidebarButton } from "@/features/install/install-app";
import { cn } from "@/lib/cn";
import { initials } from "@/components/ui/avatar";
import styles from "./sidebar.module.css";

/**
 * @typedef {Object} NavItem
 * @property {string} href
 * @property {string} label
 * @property {string} glyph
 * @property {"invitations" | "unread"} [counter]
 */

// Navegación del prototipo aprobado (I-25: «Invitaciones» en lugar de «Compartidas»).
// «Invitaciones» cuenta las pendientes recibidas; «Notificaciones», los avisos sin leer.
/** @type {NavItem[]} */
export const MAIN_NAV = [
  { href: "/", label: "Inicio", glyph: "⌂" },
  { href: "/today", label: "Hoy", glyph: "◷" },
  { href: "/lists", label: "Mis listas", glyph: "▤" },
  { href: "/stats", label: "Estadísticas", glyph: "▥" },
  { href: "/invitations", label: "Invitaciones", glyph: "✉", counter: "invitations" },
  { href: "/notifications", label: "Notificaciones", glyph: "◉", counter: "unread" },
  { href: "/trash", label: "Papelera", glyph: "⌫" },
];

/** @type {NavItem} */
export const SETTINGS = { href: "/settings", label: "Ajustes", glyph: "⚙" };

/**
 * @param {string} pathname
 * @param {string} href
 */
export function isActive(pathname, href) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** @param {{ item: NavItem; pathname: string }} props */
export function NavLink({ item, pathname }) {
  const active = isActive(pathname, item.href);
  const counts = useInboxCounts();
  const count = item.counter === "invitations" ? counts.invitations : item.counter === "unread" ? counts.unread : 0;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        styles.link,
        active ? styles.linkActive : styles.linkIdle,
      )}
    >
      <span aria-hidden="true" className={cn(styles.icon, active ? styles.iconActive : styles.iconIdle)}>
        {item.glyph}
      </span>
      {item.label}
      {count > 0 && (
        <span className={styles.badge}>
          <span aria-hidden="true">{count}</span>
          <span className="sr-only">({count} sin revisar)</span>
        </span>
      )}
    </Link>
  );
}

/**
 * Barra lateral de las pantallas con sesión, solo en escritorio. En móvil y tableta la sustituyen
 * la barra superior con la búsqueda y la navegación inferior (`mobile-nav.jsx`, 2026-12-03).
 */
export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useSession();

  return (
    <aside className={styles.sidebar}>
      <p className={styles.brand}>TASKIN</p>
      <p className={styles.tagline}>ORGANIZACIÓN PERSONAL</p>
      <p className={styles.sectionTitle}>MENÚ PRINCIPAL</p>

      {/* Paleta de comandos (2026-12-01): también con Ctrl+K desde cualquier pantalla. */}
      <button
        type="button"
        onClick={openCommandPalette}
        aria-keyshortcuts="Control+K Meta+K"
        className={styles.searchButton}
      >
        <span aria-hidden="true" className={styles.icon}>
          ⌕
        </span>
        Buscar o crear
        <kbd className={styles.kbd}>Ctrl K</kbd>
      </button>

      <nav aria-label="Principal" className={styles.nav}>
        {MAIN_NAV.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} />
        ))}
      </nav>

      <div className={styles.footer}>
        <nav aria-label="Cuenta">
          <NavLink item={SETTINGS} pathname={pathname} />
        </nav>
        <div className={styles.person}>
          <span
            aria-hidden="true"
            className={styles.avatar}
          >
            {initials(user.username)}
          </span>
          <div className={styles.personText}>
            <strong className={styles.personName}>{user.username}</strong>
            <small className={styles.personEmail}>{user.email}</small>
          </div>
        </div>
        <InstallSidebarButton />
        <button
          type="button"
          onClick={logout}
          className={styles.logout}
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
