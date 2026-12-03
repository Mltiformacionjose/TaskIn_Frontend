"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/features/auth/session-provider";
import { useInboxCounts } from "@/features/inbox/inbox-counts";
import { openCommandPalette } from "@/features/command-palette/command-palette";
import { InstallSidebarButton } from "@/features/install/install-app";
import { cn } from "@/lib/cn";

export type NavItem = { href: string; label: string; glyph: string; counter?: "invitations" | "unread" };

// Navegación del prototipo aprobado (I-25: «Invitaciones» en lugar de «Compartidas»).
// «Invitaciones» cuenta las pendientes recibidas; «Notificaciones», los avisos sin leer.
export const MAIN_NAV: NavItem[] = [
  { href: "/", label: "Inicio", glyph: "⌂" },
  { href: "/today", label: "Hoy", glyph: "◷" },
  { href: "/lists", label: "Mis listas", glyph: "▤" },
  { href: "/stats", label: "Estadísticas", glyph: "▥" },
  { href: "/invitations", label: "Invitaciones", glyph: "✉", counter: "invitations" },
  { href: "/notifications", label: "Notificaciones", glyph: "◉", counter: "unread" },
  { href: "/trash", label: "Papelera", glyph: "⌫" },
];

export const SETTINGS: NavItem = { href: "/settings", label: "Ajustes", glyph: "⚙" };

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item.href);
  const counts = useInboxCounts();
  const count = item.counter === "invitations" ? counts.invitations : item.counter === "unread" ? counts.unread : 0;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "my-[3px] flex items-center gap-[13px] rounded-[9px] px-[13px] py-[13px] text-sm whitespace-nowrap",
        active ? "bg-accent-tint text-fg" : "text-muted hover:bg-accent-tint hover:text-fg",
      )}
    >
      <span aria-hidden="true" className={cn("w-[18px] text-center", active ? "text-accent-text" : "text-muted")}>
        {item.glyph}
      </span>
      {item.label}
      {count > 0 && (
        <span className="ml-auto rounded-full bg-accent-strong px-2 py-0.5 text-xs font-bold text-on-accent">
          <span aria-hidden="true">{count}</span>
          <span className="sr-only">({count} sin revisar)</span>
        </span>
      )}
    </Link>
  );
}

function initials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

/**
 * Barra lateral de las pantallas con sesión, solo en escritorio. En móvil y tableta la sustituyen
 * la barra superior con la búsqueda y la navegación inferior (`mobile-nav.tsx`, 2026-12-03).
 */
export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useSession();

  return (
    <aside className="hidden min-h-screen w-[248px] shrink-0 flex-col bg-sidebar px-4 pt-[27px] pb-[18px] lg:flex">
      <p className="mx-3 text-[22px] font-extrabold tracking-[0.04em]">TASKIN</p>
      <p className="mx-3 mt-1.5 mb-8 text-xs tracking-[0.08em] text-muted">ORGANIZACIÓN PERSONAL</p>
      <p className="mx-3 mb-3.5 text-xs font-bold tracking-[0.08em] text-muted">MENÚ PRINCIPAL</p>

      {/* Paleta de comandos (2026-12-01): también con Ctrl+K desde cualquier pantalla. */}
      <button
        type="button"
        onClick={openCommandPalette}
        aria-keyshortcuts="Control+K Meta+K"
        className="mb-3 flex shrink-0 cursor-pointer items-center gap-[13px] rounded-[9px] border border-line px-[13px] py-2.5 text-sm whitespace-nowrap text-muted hover:text-fg"
      >
        <span aria-hidden="true" className="w-[18px] text-center">
          ⌕
        </span>
        Buscar o crear
        <kbd className="ml-auto rounded border border-line px-1.5 text-xs">Ctrl K</kbd>
      </button>

      <nav aria-label="Principal" className="flex flex-col">
        {MAIN_NAV.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} />
        ))}
      </nav>

      <div className="mt-auto border-t border-line pt-[18px]">
        <nav aria-label="Cuenta">
          <NavLink item={SETTINGS} pathname={pathname} />
        </nav>
        <div className="flex items-center gap-2.5 px-2.5 pt-3">
          <span
            aria-hidden="true"
            className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-chip text-xs font-bold"
          >
            {initials(user.username)}
          </span>
          <div className="min-w-0">
            <strong className="block truncate text-sm">{user.username}</strong>
            <small className="block truncate text-xs text-muted">{user.email}</small>
          </div>
        </div>
        <InstallSidebarButton />
        <button
          type="button"
          onClick={logout}
          className="mt-2 cursor-pointer rounded-[9px] px-[13px] py-2 text-sm whitespace-nowrap text-muted hover:text-fg"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
