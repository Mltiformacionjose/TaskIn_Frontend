"use client";

import { useRouter } from "next/navigation";
import { useCallback, useId, useMemo, type KeyboardEvent } from "react";
import { useToast } from "@/components/ui/toast";
import { notifyDataChanged } from "@/lib/data-events";
import { errorMessage } from "@/services/errors";
import { createTask } from "@/services/tasks";
import type { ListSummary } from "@/types/api";
import { buildItems, nextEnabled, type PaletteItem } from "./palette-items";
import { PaletteResults } from "./palette-results";
import { OPEN_PALETTE_EVENT, usePalette } from "./use-palette";

export { OPEN_PALETTE_EVENT, PALETTE_USED_KEY } from "./use-palette";

export function openCommandPalette(): void {
  window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
}

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Paleta de comandos (2026-12-01): Ctrl+K (⌘K en Mac) desde cualquier pantalla con sesión.
 * Patrón combobox + listbox (WAI-ARIA): ↑ ↓ para moverse, Enter para elegir, Esc para cerrar.
 * Esta pieza solo compone: abrir, buscar y el texto en `usePalette`; las opciones en
 * `palette-items.ts`; y la lista en `palette-results.tsx`.
 */
export function CommandPalette() {
  const router = useRouter();
  const toast = useToast();
  const baseId = useId();
  const palette = usePalette();
  const { dialogRef, close, trimmed, lists, results, active, setActive } = palette;

  const go = useCallback((href: string) => router.push(href), [router]);

  const create = useCallback(
    async (list: ListSummary, title: string, dueDate: string | null) => {
      try {
        const task = await createTask(list.id, { title: title.slice(0, 150), description: null, due_date: dueDate, assignee_ids: [] });
        notifyDataChanged();
        toast.show({
          message: `Tarea «${task.title}» creada en «${list.name}».`,
          action: { label: "Ver", run: async () => go(`/lists/${list.id}/tasks/${task.id}`) },
        });
      } catch (error) {
        toast.show({ message: errorMessage(error) });
      }
    },
    [go, toast],
  );

  const items = useMemo(
    () => buildItems({ query: trimmed, lists, results, today: startOfToday(), go, create }),
    [trimmed, lists, results, go, create],
  );

  const enabled = items.map((item, index) => (item.run ? index : -1)).filter((i) => i >= 0);
  const activeIndex = enabled.includes(active) ? active : (enabled[0] ?? -1);
  const optionId = (index: number) => `${baseId}-option-${index}`;

  const choose = (item: PaletteItem | undefined) => {
    if (!item?.run) return;
    close();
    void item.run();
  };

  const onInputKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (enabled.length === 0) return;
      const next = nextEnabled(enabled, activeIndex, event.key === "ArrowDown");
      setActive(next);
      document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(items[activeIndex]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label="Buscar o crear"
      onClose={() => palette.setOpen(false)}
      onClick={(event) => event.target === dialogRef.current && close()}
      className="mx-auto mt-[12vh] w-[min(640px,calc(100%-24px))] overflow-hidden rounded-[17px] border border-line bg-panel p-0 text-fg shadow-[0_22px_75px_var(--shadow)] backdrop:bg-black/60"
    >
      {palette.open && (
        <>
          <div className="flex items-center gap-3 border-b-2 border-line px-4 focus-within:border-accent">
            <span aria-hidden="true" className="text-muted">
              ⌕
            </span>
            <input
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls={`${baseId}-listbox`}
              aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
              aria-autocomplete="list"
              aria-label="Busca o escribe una tarea nueva"
              placeholder="Busca, ve a una pantalla o escribe «Comprar pan mañana #Casa»"
              value={palette.query}
              onChange={(event) => palette.setQuery(event.target.value)}
              onKeyDown={onInputKey}
              // El foco se marca con la línea de la fila (focus-within); la regla global de :focus-visible
              // (globals.css, fuera de las capas de Tailwind) dibujaría además un recuadro dentro.
              style={{ outline: "none" }}
              className="min-w-0 flex-1 bg-transparent py-4 text-[15px] placeholder:text-muted"
            />
            <kbd className="hidden rounded border border-line px-1.5 text-xs text-muted sm:inline">Esc</kbd>
          </div>
          <PaletteResults
            listboxId={`${baseId}-listbox`}
            items={items}
            activeIndex={activeIndex}
            optionId={optionId}
            onHover={setActive}
            onChoose={choose}
          />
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
