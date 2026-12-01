"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSession } from "@/features/auth/session-provider";
import { useInboxCounts } from "@/features/inbox/inbox-counts";
import { openCommandPalette } from "@/features/command-palette/command-palette";
import { InstallSidebarButton } from "@/features/install/install-app";
import { cn } from "@/lib/cn";

type NavItem = { href: string; label: string; glyph: string; counter?: "invitations" | "unread" };

// Navegación del prototipo aprobado (I-25: «Invitaciones» en lugar de «Compartidas»).
// «Invitaciones» cuenta las pendientes recibidas; «Notificaciones», los avisos sin leer.
const MAIN_NAV: NavItem[] = [
  { href: "/", label: "Inicio", glyph: "⌂" },
  { href: "/today", label: "Hoy", glyph: "◷" },
  { href: "/lists", label: "Mis listas", glyph: "▤" },
  { href: "/stats", label: "Estadísticas", glyph: "▥" },
  { href: "/invitations", label: "Invitaciones", glyph: "✉", counter: "invitations" },
  { href: "/notifications", label: "Notificaciones", glyph: "◉", counter: "unread" },
  { href: "/trash", label: "Papelera", glyph: "⌫" },
];

const SETTINGS: NavItem = { href: "/settings", label: "Ajustes", glyph: "⚙" };

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item.href);
  const counts = useInboxCounts();
  const count = item.counter === "invitations" ? counts.invitations : item.counter === "unread" ? counts.unread : 0;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-1.5 rounded-[9px] px-2 py-2 text-sm whitespace-nowrap lg:my-[3px] lg:gap-[13px] lg:px-[13px] lg:py-[13px]",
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
 * Barra lateral de las pantallas con sesión. En pantallas estrechas pasa a ser
 * una barra superior desplazable, como en el CSS del prototipo (I-26).
 */
export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useSession();
  // Barra superior (móvil y tableta): si queda algo a la derecha, el borde se difumina para que
  // se note que se puede desplazar. En escritorio es la barra lateral y no hace falta.
  const bar = useRef<HTMLElement>(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const check = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    el.addEventListener("scroll", check, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", check);
    };
  }, []);

  return (
    <aside
      ref={bar}
      data-more={more || undefined}
      className="relative flex data-more:[mask-image:linear-gradient(to_right,#000_calc(100%-48px),transparent)] lg:data-more:[mask-image:none] shrink-0 items-center gap-1 overflow-x-auto border-b border-line bg-sidebar px-3 py-2.5 lg:min-h-screen lg:w-[248px] lg:flex-col lg:items-stretch lg:gap-0 lg:overflow-visible lg:border-b-0 lg:px-4 lg:pt-[27px] lg:pb-[18px]">
      <p className="mr-2 text-[15px] font-extrabold tracking-[0.04em] lg:mx-3 lg:text-[22px]">TASKIN</p>
      <p className="mx-3 mt-1.5 mb-8 hidden text-xs tracking-[0.08em] text-muted lg:block">ORGANIZACIÓN PERSONAL</p>
      <p className="mx-3 mb-3.5 hidden text-xs font-bold tracking-[0.08em] text-muted lg:block">MENÚ PRINCIPAL</p>

      {/* Paleta de comandos (2026-12-01): también con Ctrl+K desde cualquier pantalla. */}
      <button
        type="button"
        onClick={openCommandPalette}
        aria-keyshortcuts="Control+K Meta+K"
        className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[9px] border border-line px-2 py-2 text-sm whitespace-nowrap text-muted hover:text-fg lg:mx-0 lg:mb-3 lg:gap-[13px] lg:px-[13px] lg:py-2.5"
      >
        <span aria-hidden="true" className="w-[18px] text-center">
          ⌕
        </span>
        Buscar o crear
        <kbd className="ml-auto hidden rounded border border-line px-1.5 text-xs lg:inline">Ctrl K</kbd>
      </button>

      <nav aria-label="Principal" className="flex items-center gap-0.5 lg:flex-col lg:items-stretch lg:gap-0">
        {MAIN_NAV.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} />
        ))}
      </nav>

      <div className="flex items-center lg:mt-auto lg:block lg:border-t lg:border-line lg:pt-[18px]">
        <nav aria-label="Cuenta">
          <NavLink item={SETTINGS} pathname={pathname} />
        </nav>
        <div className="hidden items-center gap-2.5 px-2.5 pt-3 lg:flex">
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
          className="ml-1 cursor-pointer rounded-[9px] px-2 py-2 text-sm whitespace-nowrap text-muted hover:text-fg lg:mt-2 lg:ml-0 lg:px-[13px]"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
