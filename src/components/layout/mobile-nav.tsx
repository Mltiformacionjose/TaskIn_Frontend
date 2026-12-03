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
import { isActive, MAIN_NAV, NavLink, SETTINGS, type NavItem } from "./sidebar";

// Navegación de móvil y tableta (2026-12-03, petición del desarrollador): lo más usado, abajo, al
// alcance del pulgar; arriba, solo la búsqueda. El resto está en «Más».
const TAB_LABELS: Record<string, string> = { "/": "Inicio", "/today": "Hoy", "/lists": "Listas", "/notifications": "Avisos" };
const TABS = MAIN_NAV.filter((item) => item.href in TAB_LABELS);
const MORE: NavItem[] = [...MAIN_NAV.filter((item) => !(item.href in TAB_LABELS)), SETTINGS];

const TAB = "flex min-h-14 w-full cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[9px] text-xs";

function TabContent({ glyph, label, count, active }: { glyph: string; label: string; count: number; active: boolean }) {
  return (
    <>
      <span aria-hidden="true" className={cn("relative text-lg leading-none", active && "text-accent-text")}>
        {glyph}
        {count > 0 && (
          <span className="absolute -top-1.5 left-full rounded-full bg-accent-strong px-1.5 py-0.5 text-[10px] leading-none font-bold text-on-accent">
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
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-sidebar px-4 py-2.5 lg:hidden">
      <p className="text-[15px] font-extrabold tracking-[0.04em]">TASKIN</p>
      <button
        type="button"
        onClick={openCommandPalette}
        className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-[9px] border border-line bg-panel px-3.5 text-left text-sm text-muted hover:text-fg"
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
  const dialog = useRef<HTMLDialogElement>(null);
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
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-sidebar px-2 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-5 gap-1">
          {TABS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(TAB, active ? "bg-accent-tint font-bold text-fg" : "text-muted hover:text-fg")}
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
              className={cn(TAB, moreActive ? "bg-accent-tint font-bold text-fg" : "text-muted hover:text-fg")}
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
        className="mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-t-[17px] border border-line bg-panel p-0 text-fg backdrop:bg-black/60"
      >
        <div className="p-4 pb-[max(16px,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
            <div className="min-w-0">
              <strong className="block truncate text-sm">{user.username}</strong>
              <small className="block truncate text-xs text-muted">{user.email}</small>
            </div>
            <Button variant="secondary" onClick={() => dialog.current?.close()}>
              Cerrar
            </Button>
          </div>
          {/* Pulsar la pantalla en la que ya se está no cambia la ruta: se cierra aquí. */}
          <nav aria-label="Más pantallas" className="py-2" onClick={() => dialog.current?.close()}>
            {MORE.map((item) => (
              <NavLink key={item.href} item={item} pathname={pathname} />
            ))}
          </nav>
          <div className="border-t border-line pt-2">
            <InstallSidebarButton />
            <button
              type="button"
              onClick={logout}
              className="min-h-11 w-full cursor-pointer rounded-[9px] px-[13px] text-left text-sm text-muted hover:text-fg"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
