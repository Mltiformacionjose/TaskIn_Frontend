import { cn } from "@/lib/cn";
import type { PaletteItem } from "./palette-items";
import styles from "./palette-results.module.css";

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
    <ul id={listboxId} role="listbox" aria-label="Resultados" className={styles.list}>
      {items.length === 0 && (
        <li role="presentation" className={styles.empty}>
          Sin resultados.
        </li>
      )}
      {sections.map((section) => (
        <li key={section} role="presentation">
          <p aria-hidden="true" className={styles.groupTitle}>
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
      className={cn(styles.option, active && styles.active, !item.run && styles.disabled)}
    >
      <span aria-hidden="true" className={styles.icon}>
        {item.glyph}
      </span>
      <span className={styles.text}>
        <span className={styles.label}>{item.label}</span>
        {item.hint && <span className={styles.hint}>{item.hint}</span>}
      </span>
    </li>
  );
}
