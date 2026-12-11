import { TASK_STATUS } from "@/features/tasks/status";
import { formatShortDate } from "@/lib/dates";
import { normalize, parseQuickAdd } from "@/lib/quick-add";
import { saveThemePreference } from "@/lib/theme";
/** @import { ListSummary, SearchResult } from "@/types/api" */

/**
 * Una opción de la paleta.
 *
 * @typedef {Object} PaletteItem
 * @property {string} id
 * @property {string} section
 * @property {string} label
 * @property {string} [hint]
 * @property {string} glyph
 * @property {() => void | Promise<void>} [run] Sin acción: se ve, pero no se puede elegir (explica por qué).
 */

/**
 * Crea la tarea escrita en la lista indicada.
 *
 * @typedef {(list: ListSummary, title: string, dueDate: string | null) => Promise<void>} CreateTask
 */

/**
 * @typedef {Object} BuildOptions
 * @property {string} query El texto escrito, sin espacios al principio ni al final.
 * @property {ListSummary[]} lists
 * @property {SearchResult | null} results
 * @property {Date} today
 * @property {(href: string) => void} go
 * @property {CreateTask} create
 */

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
 *
 * @param {BuildOptions} buildOptions
 * @returns {PaletteItem[]}
 */
export function buildItems({ query, lists, results, today, go, create }) {
  if (query.length === 0) return [...screenItems("", go), ...actionItems(lists, go)];
  return [
    ...createItem(query, lists, today, create),
    .../** @type {PaletteItem[]} */ ((results?.lists ?? []).map((l) => ({
      id: `list-${l.id}`,
      section: "Listas",
      label: l.name,
      hint: l.list_type === "shared" ? "Compartida" : "Personal",
      glyph: "▤",
      run: () => go(`/lists/${l.id}`),
    }))),
    .../** @type {PaletteItem[]} */ ((results?.tasks ?? []).map((t) => ({
      id: `task-${t.id}`,
      section: "Tareas",
      label: t.title,
      hint: [t.list_name, t.due_date ? formatShortDate(t.due_date) : null, TASK_STATUS[t.status].label].filter(Boolean).join(" · "),
      glyph: t.status === "done" ? "✓" : "○",
      run: () => go(`/lists/${t.list_id}/tasks/${t.id}`),
    }))),
    ...screenItems(query, go),
  ];
}

/**
 * @param {string} filter
 * @param {(href: string) => void} go
 * @returns {PaletteItem[]}
 */
function screenItems(filter, go) {
  return SCREENS.filter((s) => normalize(s.label).includes(normalize(filter))).map((s) => ({
    id: `go-${s.href}`,
    section: "Ir a",
    label: s.label,
    glyph: s.glyph,
    run: () => go(s.href),
  }));
}

/**
 * @param {ListSummary[]} lists
 * @param {(href: string) => void} go
 * @returns {PaletteItem[]}
 */
function actionItems(lists, go) {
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

/**
 * «Crear la tarea…», o la razón por la que aún no se puede. Vacío si no hay título.
 *
 * @param {string} query
 * @param {ListSummary[]} lists
 * @param {Date} today
 * @param {CreateTask} create
 * @returns {PaletteItem[]}
 */
function createItem(query, lists, today, create) {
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

/**
 * Por qué no se puede crear todavía, o null si se puede.
 *
 * @param {string | null} unknownList
 * @param {ListSummary | undefined} list
 * @param {string | null} dueDate
 * @returns {string | null}
 */
function createBlocker(unknownList, list, dueDate) {
  if (unknownList) return `No hay una sola lista que empiece por «${unknownList}»`;
  if (!list) return "Cargando tus listas…";
  if (list.due_date_required && !dueDate) return `«${list.name}» exige fecha: añade, por ejemplo, «mañana»`;
  return null;
}

/**
 * Posición de la siguiente opción elegible al pulsar ↑ o ↓ (da la vuelta).
 *
 * @param {number[]} enabled
 * @param {number} current
 * @param {boolean} down
 * @returns {number}
 */
export function nextEnabled(enabled, current, down) {
  const at = enabled.indexOf(current);
  return enabled[down ? (at + 1) % enabled.length : (at - 1 + enabled.length) % enabled.length];
}
