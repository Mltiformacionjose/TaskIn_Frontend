"use client";

import { useRouter } from "next/navigation";
import { useCallback, useId, useMemo } from "react";
/** @import { KeyboardEvent } from "react" */
import { useToast } from "@/components/ui/toast";
import { notifyDataChanged } from "@/lib/data-events";
import { errorMessage } from "@/services/errors";
import { createTask } from "@/services/tasks";
/** @import { ListSummary } from "@/types/api" */
import { buildItems, nextEnabled } from "./palette-items";
/** @import { PaletteItem } from "./palette-items" */
import { PaletteResults } from "./palette-results";
import { OPEN_PALETTE_EVENT, usePalette } from "./use-palette";
import styles from "./command-palette.module.css";

export { OPEN_PALETTE_EVENT, PALETTE_USED_KEY } from "./use-palette";

/** @returns {void} */
export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
}

/** @returns {Date} */
function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Paleta de comandos (2026-12-01): Ctrl+K (⌘K en Mac) desde cualquier pantalla con sesión.
 * Patrón combobox + listbox (WAI-ARIA): ↑ ↓ para moverse, Enter para elegir, Esc para cerrar.
 * Esta pieza solo compone: abrir, buscar y el texto en `usePalette`; las opciones en
 * `palette-items.js`; y la lista en `palette-results.jsx`.
 */
export function CommandPalette() {
  const router = useRouter();
  const toast = useToast();
  const baseId = useId();
  const palette = usePalette();
  const { dialogRef, close, trimmed, lists, results, active, setActive } = palette;

  const go = useCallback((/** @type {string} */ href) => router.push(href), [router]);

  const create = useCallback(
    /**
     * @param {ListSummary} list
     * @param {string} title
     * @param {string | null} dueDate
     */
    async (list, title, dueDate) => {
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
  /** @param {number} index */
  const optionId = (index) => `${baseId}-option-${index}`;

  /** @param {PaletteItem | undefined} item */
  const choose = (item) => {
    if (!item?.run) return;
    close();
    void item.run();
  };

  /** @param {KeyboardEvent<HTMLInputElement>} event */
  const onInputKey = (event) => {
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
      className={styles.dialog}
    >
      {palette.open && (
        <>
          <div className={styles.searchRow}>
            <span aria-hidden="true" className={styles.searchIcon}>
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
              className={styles.input}
            />
            <kbd className={styles.escKey}>Esc</kbd>
          </div>
          <PaletteResults
            listboxId={`${baseId}-listbox`}
            items={items}
            activeIndex={activeIndex}
            optionId={optionId}
            onHover={setActive}
            onChoose={choose}
          />
          <p className={styles.footer}>
            <kbd className={styles.kbd}>↑</kbd> <kbd className={styles.kbd}>↓</kbd> para
            moverte · <kbd className={styles.kbd}>Enter</kbd> para elegir · fechas como «mañana», «el
            viernes» o «15/12» y la lista con «#»
          </p>
        </>
      )}
    </dialog>
  );
}
