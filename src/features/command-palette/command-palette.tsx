"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useToast } from "@/components/ui/toast";
import { TASK_STATUS } from "@/features/tasks/status";
import { notifyDataChanged } from "@/lib/data-events";
import { formatShortDate } from "@/lib/dates";
import { normalize, parseQuickAdd } from "@/lib/quick-add";
import { saveThemePreference } from "@/lib/theme";
import { errorMessage } from "@/services/errors";
import { getLists } from "@/services/lists";
import { search } from "@/services/search";
import { createTask } from "@/services/tasks";
import type { ListSummary, SearchResult } from "@/types/api";

/** Evento para abrir la paleta desde un botón (barra lateral). */
export const OPEN_PALETTE_EVENT = "taskin:open-palette";

/** Se ha abierto alguna vez (paso de los primeros pasos del Inicio). En este navegador. */
export const PALETTE_USED_KEY = "taskin-palette-used";

export function openCommandPalette(): void {
  window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
}

type Item = {
  id: string;
  section: string;
  label: string;
  hint?: string;
  glyph: string;
  /** Sin acción: se ve, pero no se puede elegir (explica por qué). */
  run?: () => void | Promise<void>;
};

const SCREENS = [
  { href: "/", label: "Inicio", glyph: "⌂" },
  { href: "/today", label: "Hoy", glyph: "◷" },
  { href: "/lists", label: "Mis listas", glyph: "▤" },
  { href: "/stats", label: "Estadísticas", glyph: "▥" },
  { href: "/invitations", label: "Invitaciones", glyph: "✉" },
  { href: "/notifications", label: "Notificaciones", glyph: "◉" },
  { href: "/trash", label: "Papelera", glyph: "⌫" },
  { href: "/settings", label: "Ajustes", glyph: "⚙" },
];

const SEARCH_DELAY_MS = 200;

function today(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Paleta de comandos (2026-12-01): Ctrl+K (⌘K en Mac) desde cualquier pantalla con sesión.
 * - Sin texto: ir a una pantalla, nueva tarea, cambiar de tema.
 * - Con texto: crear la tarea tal cual se escribe («Comprar pan mañana #Casa», lib/quick-add.ts),
 *   y buscar listas y tareas (GET /search, solo de mis listas) y pantallas.
 * Patrón combobox + listbox (WAI-ARIA): ↑ ↓ para moverse, Enter para elegir, Esc para cerrar.
 */
export function CommandPalette() {
  const router = useRouter();
  const toast = useToast();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [lists, setLists] = useState<ListSummary[]>([]);
  const [results, setResults] = useState<SearchResult | null>(null);
  const [active, setActive] = useState(0);

  const show = useCallback(() => {
    setQuery("");
    setResults(null);
    setActive(0);
    setOpen(true);
    dialogRef.current?.showModal();
    try {
      localStorage.setItem(PALETTE_USED_KEY, "1"); // primeros pasos del Inicio
    } catch {
      // Sin localStorage: no pasa nada.
    }
    getLists()
      .then(setLists)
      .catch(() => setLists([]));
  }, []);

  const close = useCallback(() => dialogRef.current?.close(), []);

  // Ctrl+K / ⌘K abre o cierra, también mientras se escribe en un campo.
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialogRef.current?.open) close();
        else if (!document.querySelector("dialog[open]")) show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, show);
    };
  }, [show, close]);

  // Búsqueda en la API, con una pequeña espera para no pedir en cada tecla.
  const trimmed = query.trim();
  useEffect(() => {
    if (!open || trimmed.length === 0) return;
    let current = true;
    const timer = window.setTimeout(() => {
      search(trimmed.slice(0, 100))
        .then((r) => current && setResults(r))
        .catch(() => current && setResults({ lists: [], tasks: [] }));
    }, SEARCH_DELAY_MS);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [open, trimmed]);

  const go = useCallback((href: string) => router.push(href), [router]);

  const items = useMemo<Item[]>(() => {
    const screens = (filter: string) =>
      SCREENS.filter((s) => normalize(s.label).includes(normalize(filter))).map<Item>((s) => ({
        id: `go-${s.href}`,
        section: "Ir a",
        label: s.label,
        glyph: s.glyph,
        run: () => go(s.href),
      }));

    if (trimmed.length === 0) {
      const defaultList = lists.find((l) => l.is_default);
      return [
        ...screens(""),
        {
          id: "new-task",
          section: "Acciones",
          label: "Nueva tarea",
          hint: "o escribe aquí: «Comprar pan mañana #Casa»",
          glyph: "＋",
          run: defaultList ? () => go(`/lists/${defaultList.id}/tasks/new`) : undefined,
        },
        { id: "theme-light", section: "Acciones", label: "Usar el modo claro", glyph: "☀", run: () => saveThemePreference("light") },
        { id: "theme-dark", section: "Acciones", label: "Usar el modo oscuro", glyph: "☾", run: () => saveThemePreference("dark") },
      ];
    }

    const parsed = parseQuickAdd(trimmed, lists, today());
    const out: Item[] = [];
    if (parsed.title) {
      const list = parsed.list ? lists.find((l) => l.id === parsed.list?.id) : undefined;
      const blocked = parsed.unknownList
        ? `No hay una sola lista que empiece por «${parsed.unknownList}»`
        : !list
          ? "Cargando tus listas…"
          : list.due_date_required && !parsed.dueDate
            ? `«${list.name}» exige fecha: añade, por ejemplo, «mañana»`
            : null;
      const details = [parsed.dueDate ? `vence ${formatShortDate(parsed.dueDate)}` : "sin fecha", list ? `en «${list.name}»` : null]
        .filter(Boolean)
        .join(" · ");
      out.push({
        id: "create",
        section: "Crear",
        label: `Crear la tarea «${parsed.title}»`,
        hint: blocked ?? details,
        glyph: "＋",
        run:
          blocked || !list
            ? undefined
            : async () => {
                try {
                  const task = await createTask(list.id, {
                    title: parsed.title.slice(0, 150),
                    description: null,
                    due_date: parsed.dueDate,
                    assignee_ids: [],
                  });
                  notifyDataChanged();
                  toast.show({
                    message: `Tarea «${task.title}» creada en «${list.name}».`,
                    action: { label: "Ver", run: async () => go(`/lists/${list.id}/tasks/${task.id}`) },
                  });
                } catch (error) {
                  toast.show({ message: errorMessage(error) });
                }
              },
      });
    }
    for (const l of results?.lists ?? []) {
      out.push({
        id: `list-${l.id}`,
        section: "Listas",
        label: l.name,
        hint: l.list_type === "shared" ? "Compartida" : "Personal",
        glyph: "▤",
        run: () => go(`/lists/${l.id}`),
      });
    }
    for (const t of results?.tasks ?? []) {
      out.push({
        id: `task-${t.id}`,
        section: "Tareas",
        label: t.title,
        hint: [t.list_name, t.due_date ? formatShortDate(t.due_date) : null, TASK_STATUS[t.status].label]
          .filter(Boolean)
          .join(" · "),
        glyph: t.status === "done" ? "✓" : "○",
        run: () => go(`/lists/${t.list_id}/tasks/${t.id}`),
      });
    }
    out.push(...screens(trimmed));
    return out;
  }, [trimmed, lists, results, go, toast]);

  const enabled = items.map((item, index) => (item.run ? index : -1)).filter((i) => i >= 0);
  const activeIndex = enabled.includes(active) ? active : (enabled[0] ?? -1);
  const optionId = (index: number) => `${baseId}-option-${index}`;

  const choose = (item: Item | undefined) => {
    if (!item?.run) return;
    close();
    void item.run();
  };

  const onInputKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (enabled.length === 0) return;
      const at = enabled.indexOf(activeIndex);
      const next = event.key === "ArrowDown" ? (at + 1) % enabled.length : (at - 1 + enabled.length) % enabled.length;
      setActive(enabled[next]);
      document.getElementById(optionId(enabled[next]))?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(items[activeIndex]);
    }
  };

  const sections = [...new Set(items.map((i) => i.section))];

  return (
    <dialog
      ref={dialogRef}
      aria-label="Buscar o crear"
      onClose={() => setOpen(false)}
      onClick={(event) => event.target === dialogRef.current && close()}
      className="mx-auto mt-[12vh] w-[min(640px,calc(100%-24px))] overflow-hidden rounded-[17px] border border-line bg-panel p-0 text-fg shadow-[0_22px_75px_var(--shadow)] backdrop:bg-black/60"
    >
      {open && (
        <>
          <div className="flex items-center gap-3 border-b-2 border-line px-4 focus-within:border-accent">
            <span aria-hidden="true" className="text-muted">
              ⌕
            </span>
            <input
              ref={inputRef}
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls={`${baseId}-listbox`}
              aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
              aria-autocomplete="list"
              aria-label="Busca o escribe una tarea nueva"
              placeholder="Busca, ve a una pantalla o escribe «Comprar pan mañana #Casa»"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
                if (event.target.value.trim().length === 0) setResults(null);
              }}
              onKeyDown={onInputKey}
              // El foco se marca con la línea de la fila (focus-within); la regla global de :focus-visible
              // (globals.css, fuera de las capas de Tailwind) dibujaría además un recuadro dentro.
              style={{ outline: "none" }}
              className="min-w-0 flex-1 bg-transparent py-4 text-[15px] placeholder:text-muted"
            />
            <kbd className="hidden rounded border border-line px-1.5 text-xs text-muted sm:inline">Esc</kbd>
          </div>
          <ul id={`${baseId}-listbox`} role="listbox" aria-label="Resultados" className="max-h-[min(420px,55vh)] overflow-y-auto p-2">
            {items.length === 0 && (
              <li role="presentation" className="px-3 py-6 text-center text-sm text-muted">
                Sin resultados.
              </li>
            )}
            {sections.map((section) => (
              <li key={section} role="presentation">
                <p aria-hidden="true" className="px-3 pt-2 pb-1 text-xs font-bold tracking-[0.06em] text-muted uppercase">
                  {section}
                </p>
                <ul role="group" aria-label={section}>
                  {items.map((item, index) =>
                    item.section !== section ? null : (
                      <li
                        key={item.id}
                        id={optionId(index)}
                        role="option"
                        aria-selected={index === activeIndex}
                        aria-disabled={!item.run || undefined}
                        onMouseMove={() => item.run && index !== activeIndex && setActive(index)}
                        onClick={() => choose(item)}
                        className={
                          "flex cursor-pointer items-center gap-3 rounded-[9px] px-3 py-2.5 text-sm " +
                          (index === activeIndex ? "bg-accent-tint" : "") +
                          (!item.run ? " cursor-default" : "")
                        }
                      >
                        <span aria-hidden="true" className="w-5 shrink-0 text-center text-accent-text">
                          {item.glyph}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">{item.label}</span>
                          {item.hint && <span className="block truncate text-xs text-muted">{item.hint}</span>}
                        </span>
                      </li>
                    ),
                  )}
                </ul>
              </li>
            ))}
          </ul>
          <p className="border-t border-line px-4 py-2.5 text-xs text-muted">
            <kbd className="rounded border border-line px-1">↑</kbd> <kbd className="rounded border border-line px-1">↓</kbd> para
            moverte · <kbd className="rounded border border-line px-1">Enter</kbd> para elegir · fechas como «mañana», «el
            viernes» o «15/12» y la lista con «#»
          </p>
        </>
      )}
    </dialog>
  );
}
