import { cn } from "@/lib/cn";
import type { PaletteItem } from "./palette-items";

type ResultsProps = {
  listboxId: string;
  items: PaletteItem[];
  activeIndex: number;
  optionId: (index: number) => string;
  onHover: (index: number) => void;
  onChoose: (item: PaletteItem) => void;
};

/** Las opciones agrupadas por sección (patrón listbox de WAI-ARIA). */
export function PaletteResults({ listboxId, items, activeIndex, optionId, onHover, onChoose }: ResultsProps) {
  const sections = [...new Set(items.map((i) => i.section))];
  return (
    <ul id={listboxId} role="listbox" aria-label="Resultados" className="max-h-[min(420px,55vh)] overflow-y-auto p-2">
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
                <Option
                  key={item.id}
                  id={optionId(index)}
                  item={item}
                  active={index === activeIndex}
                  onHover={() => item.run && index !== activeIndex && onHover(index)}
                  onChoose={() => onChoose(item)}
                />
              ),
            )}
          </ul>
        </li>
      ))}
    </ul>
  );
}

type OptionProps = { id: string; item: PaletteItem; active: boolean; onHover: () => void; onChoose: () => void };

function Option({ id, item, active, onHover, onChoose }: OptionProps) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      aria-disabled={!item.run || undefined}
      onMouseMove={onHover}
      onClick={onChoose}
      className={cn("flex cursor-pointer items-center gap-3 rounded-[9px] px-3 py-2.5 text-sm", active && "bg-accent-tint", !item.run && "cursor-default")}
    >
      <span aria-hidden="true" className="w-5 shrink-0 text-center text-accent-text">
        {item.glyph}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{item.label}</span>
        {item.hint && <span className="block truncate text-xs text-muted">{item.hint}</span>}
      </span>
    </li>
  );
}
