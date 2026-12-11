import { TASK_STATUS } from "@/features/tasks/status";
import { formatShortDate } from "@/lib/dates";
import { normalize, parseQuickAdd } from "@/lib/quick-add";
import { saveThemePreference } from "@/lib/theme";
import type { ListSummary, SearchResult } from "@/types/api";

/** Una opción de la paleta. */
export type PaletteItem = {
  id: string;
  section: string;
  label: string;
  hint?: string;
  glyph: string;
  /** Sin acción: se ve, pero no se puede elegir (explica por qué). */
  run?: () => void | Promise<void>;
};

/** Crea la tarea escrita en la lista indicada. */
export type CreateTask = (list: ListSummary, title: string, dueDate: string | null) => Promise<void>;

type BuildOptions = {
  /** El texto escrito, sin espacios al principio ni al final. */
  query: string;
  lists: ListSummary[];
  results: SearchResult | null;
  today: Date;
  go: (href: string) => void;
  create: CreateTask;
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

/**
 * Las opciones de la paleta. Sin texto: pantallas, nueva tarea y tema. Con texto: crear la tarea
 * tal cual se escribe («Comprar pan mañana #Casa»), las listas y tareas encontradas y las pantallas.
 */
export function buildItems({ query, lists, results, today, go, create }: BuildOptions): PaletteItem[] {
  if (query.length === 0) return [...screenItems("", go), ...actionItems(lists, go)];
  return [
    ...createItem(query, lists, today, create),
    ...(results?.lists ?? []).map<PaletteItem>((l) => ({
      id: `list-${l.id}`,
      section: "Listas",
      label: l.name,
      hint: l.list_type === "shared" ? "Compartida" : "Personal",
      glyph: "▤",
      run: () => go(`/lists/${l.id}`),
    })),
    ...(results?.tasks ?? []).map<PaletteItem>((t) => ({
      id: `task-${t.id}`,
      section: "Tareas",
      label: t.title,
      hint: [t.list_name, t.due_date ? formatShortDate(t.due_date) : null, TASK_STATUS[t.status].label].filter(Boolean).join(" · "),
      glyph: t.status === "done" ? "✓" : "○",
      run: () => go(`/lists/${t.list_id}/tasks/${t.id}`),
    })),
    ...screenItems(query, go),
  ];
}

function screenItems(filter: string, go: (href: string) => void): PaletteItem[] {
  return SCREENS.filter((s) => normalize(s.label).includes(normalize(filter))).map((s) => ({
    id: `go-${s.href}`,
    section: "Ir a",
    label: s.label,
    glyph: s.glyph,
    run: () => go(s.href),
  }));
}

function actionItems(lists: ListSummary[], go: (href: string) => void): PaletteItem[] {
  const defaultList = lists.find((l) => l.is_default);
  return [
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

/** «Crear la tarea…», o la razón por la que aún no se puede. Vacío si no hay título. */
function createItem(query: string, lists: ListSummary[], today: Date, create: CreateTask): PaletteItem[] {
  const parsed = parseQuickAdd(query, lists, today);
  if (!parsed.title) return [];
  const list = parsed.list ? lists.find((l) => l.id === parsed.list?.id) : undefined;
  const blocked = createBlocker(parsed.unknownList, list, parsed.dueDate);
  const details = [parsed.dueDate ? `vence ${formatShortDate(parsed.dueDate)}` : "sin fecha", list ? `en «${list.name}»` : null]
    .filter(Boolean)
    .join(" · ");
  return [
    {
      id: "create",
      section: "Crear",
      label: `Crear la tarea «${parsed.title}»`,
      hint: blocked ?? details,
      glyph: "＋",
      run: blocked || !list ? undefined : () => create(list, parsed.title, parsed.dueDate),
    },
  ];
}

/** Por qué no se puede crear todavía, o null si se puede. */
function createBlocker(unknownList: string | null, list: ListSummary | undefined, dueDate: string | null): string | null {
  if (unknownList) return `No hay una sola lista que empiece por «${unknownList}»`;
  if (!list) return "Cargando tus listas…";
  if (list.due_date_required && !dueDate) return `«${list.name}» exige fecha: añade, por ejemplo, «mañana»`;
  return null;
}

/** Posición de la siguiente opción elegible al pulsar ↑ o ↓ (da la vuelta). */
export function nextEnabled(enabled: number[], current: number, down: boolean): number {
  const at = enabled.indexOf(current);
  return enabled[down ? (at + 1) % enabled.length : (at - 1 + enabled.length) % enabled.length];
}
