/**
 * Añadir rápido escribiendo (2026-12-01), sin IA: «Comprar pan mañana #Casa» → título «Comprar pan»,
 * fecha de mañana y la lista «Casa». Lo usan la paleta (Ctrl+K) y la vista «Hoy».
 *
 * - `#nombre`: la lista. Se compara sin mayúsculas, acentos ni espacios: exacta, si no, la única que
 *   empieza así (`#trabajo` → «Trabajo de fin de grado»). Sin `#`, la lista por defecto.
 * - Fecha, en cualquier parte del texto (y un «para» o «el» delante, si lo hay): hoy, mañana, pasado
 *   mañana, un día de la semana (el próximo; si es hoy, el de la semana que viene), «en 3 días»,
 *   «la próxima semana», «15/12», «15/12/2027», «15 de diciembre», «15 dic» y «el 15». Una fecha
 *   ya pasada este año (o este mes, en «el 15») pasa a la siguiente.
 *
 * No importa nada: es una función pura que se prueba sin navegador.
 */

/**
 * @typedef {Object} QuickAddList
 * @property {number} id
 * @property {string} name
 * @property {boolean} is_default
 */

/**
 * @typedef {Object} QuickAddResult
 * @property {string} title
 * @property {string | null} dueDate AAAA-MM-DD o null.
 * @property {string | null} dateText Texto de la fecha tal como se escribió («mañana»), para enseñarlo.
 * @property {QuickAddList | null} list
 * @property {string | null} unknownList El `#nombre` escrito, si no coincide con ninguna lista (o con varias).
 */

/** @type {Record<string, number>} */
const WEEKDAYS = {
  domingo: 0,
  lunes: 1,
  martes: 2,
  miercoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
};

/** @type {Record<string, number>} */
const MONTHS = {
  ene: 1, enero: 1, feb: 2, febrero: 2, mar: 3, marzo: 3, abr: 4, abril: 4, may: 5, mayo: 5,
  jun: 6, junio: 6, jul: 7, julio: 7, ago: 8, agosto: 8, sep: 9, sept: 9, septiembre: 9, setiembre: 9,
  oct: 10, octubre: 10, nov: 11, noviembre: 11, dic: 12, diciembre: 12,
};

/** @type {Record<string, number>} */
const NUMBERS = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, diez: 10, quince: 15 };

/**
 * Minúsculas y sin acentos, para comparar.
 *
 * @param {string} text
 * @returns {string}
 */
export function normalize(text) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * @param {Date} date
 * @returns {string}
 */
function iso(date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

/**
 * @param {Date} date
 * @param {number} days
 * @returns {Date}
 */
function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/**
 * Fecha válida (31/02 no lo es) o null.
 *
 * @param {number} year
 * @param {number} month
 * @param {number} day
 * @returns {Date | null}
 */
function makeDate(year, month, day) {
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

/**
 * Día y mes sin año: este año, o el siguiente si ya ha pasado.
 *
 * @param {Date} today
 * @param {number} day
 * @param {number} month
 * @returns {Date | null}
 */
function nextDayMonth(today, day, month) {
  const date = makeDate(today.getFullYear(), month, day);
  if (!date) return null;
  return date < today ? makeDate(today.getFullYear() + 1, month, day) : date;
}

/**
 * @typedef {Object} DateRule
 * @property {RegExp} pattern
 * @property {(m: RegExpExecArray, today: Date) => Date | null} resolve
 */

const PREFIX = String.raw`(?:(?:para|el|este|esta|la)\s+)?`;
const WORD_END = String.raw`(?![\p{L}\d])`;

/**
 * Reglas en orden: las más largas primero («pasado mañana» antes que «mañana»).
 *
 * @type {DateRule[]}
 */
const RULES = [
  { pattern: new RegExp(String.raw`${PREFIX}pasado\s+manana${WORD_END}`, "iu"), resolve: (_, t) => addDays(t, 2) },
  // «por la mañana» o «esta mañana» hablan de la mañana del día, no de mañana.
  {
    pattern: new RegExp(String.raw`(?<!(?:la|esta)\s+)(?:para\s+)?manana${WORD_END}`, "iu"),
    resolve: (_, t) => addDays(t, 1),
  },
  { pattern: new RegExp(String.raw`${PREFIX}hoy${WORD_END}`, "iu"), resolve: (_, t) => t },
  {
    pattern: new RegExp(String.raw`${PREFIX}(?:proxima\s+semana|semana\s+que\s+viene)${WORD_END}`, "iu"),
    resolve: (_, t) => addDays(t, 7),
  },
  {
    pattern: new RegExp(String.raw`(?:en|dentro\s+de)\s+(\d{1,3}|un|una|uno|dos|tres|cuatro|cinco|seis|siete|diez|quince)\s+(dias?|semanas?)${WORD_END}`, "iu"),
    resolve: (m, t) => {
      const n = /^\d+$/.test(m[1]) ? Number(m[1]) : NUMBERS[m[1].toLowerCase()];
      return addDays(t, m[2].toLowerCase().startsWith("semana") ? n * 7 : n);
    },
  },
  {
    pattern: new RegExp(String.raw`${PREFIX}(?:proximo\s+)?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)${WORD_END}`, "iu"),
    resolve: (m, t) => {
      const target = WEEKDAYS[m[1].toLowerCase()];
      const diff = (target - t.getDay() + 7) % 7;
      return addDays(t, diff === 0 ? 7 : diff);
    },
  },
  {
    pattern: new RegExp(String.raw`${PREFIX}(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}))?${WORD_END}`, "u"),
    resolve: (m, t) => (m[3] ? makeDate(Number(m[3]), Number(m[2]), Number(m[1])) : nextDayMonth(t, Number(m[1]), Number(m[2]))),
  },
  {
    pattern: new RegExp(String.raw`${PREFIX}(\d{1,2})\s+(?:de\s+)?(${Object.keys(MONTHS).sort((a, b) => b.length - a.length).join("|")})\.?${WORD_END}`, "iu"),
    resolve: (m, t) => nextDayMonth(t, Number(m[1]), MONTHS[m[2].toLowerCase()]),
  },
  {
    pattern: new RegExp(String.raw`(?:para\s+)?el\s+(?:dia\s+)?(\d{1,2})${WORD_END}`, "iu"),
    resolve: (m, t) => {
      const day = Number(m[1]);
      const thisMonth = makeDate(t.getFullYear(), t.getMonth() + 1, day);
      if (thisMonth && thisMonth >= t) return thisMonth;
      const next = new Date(t.getFullYear(), t.getMonth() + 1, 1);
      return makeDate(next.getFullYear(), next.getMonth() + 1, day);
    },
  },
];

/**
 * Busca una lista por `#nombre`: exacta; si no, la única que empieza así.
 *
 * @param {string} token
 * @param {QuickAddList[]} lists
 * @returns {QuickAddList | null}
 */
function findList(token, lists) {
  const key = normalize(token).replace(/[\s_-]+/g, "");
  /** @param {string} name */
  const squash = (name) => normalize(name).replace(/[\s_-]+/g, "");
  const exact = lists.filter((l) => squash(l.name) === key);
  if (exact.length === 1) return exact[0];
  const prefix = lists.filter((l) => squash(l.name).startsWith(key));
  return prefix.length === 1 ? prefix[0] : null;
}

/**
 * Interpreta el texto. `today` = la fecha de hoy (a medianoche, hora local). Los acentos se
 * comparan quitándolos, pero el título conserva lo que se escribió.
 *
 * @param {string} input
 * @param {QuickAddList[]} lists
 * @param {Date} today
 * @returns {QuickAddResult}
 */
export function parseQuickAdd(input, lists, today) {
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let text = input;

  // La lista: el primer «#palabra» (se admiten «_» y «-» para nombres de varias palabras).
  /** @type {QuickAddList | null} */
  let list = null;
  /** @type {string | null} */
  let unknownList = null;
  const tag = /(^|\s)#([\p{L}\d_-]+)/u.exec(text);
  if (tag) {
    list = findList(tag[2], lists);
    if (!list) unknownList = tag[2];
    text = text.slice(0, tag.index) + tag[1] + text.slice(tag.index + tag[0].length);
  }
  if (!list && !unknownList) list = lists.find((l) => l.is_default) ?? null;

  // La fecha: se busca sobre el texto sin acentos (misma longitud), y se recorta en el original.
  /** @type {string | null} */
  let dueDate = null;
  /** @type {string | null} */
  let dateText = null;
  const plain = text.normalize("NFD").replace(/[̀-ͯ]/g, "");
  const sameLength = plain.length === text.length;
  for (const rule of RULES) {
    const match = rule.pattern.exec(sameLength ? plain : text);
    if (!match) continue;
    const before = (sameLength ? plain : text).slice(0, match.index);
    if (before.length > 0 && /[\p{L}\d]$/u.test(before)) continue; // en medio de una palabra
    const date = rule.resolve(match, base);
    if (!date) continue;
    dueDate = iso(date);
    dateText = text.slice(match.index, match.index + match[0].length).trim();
    text = text.slice(0, match.index) + " " + text.slice(match.index + match[0].length);
    break;
  }

  const title = text.replace(/\s+/g, " ").trim();
  return { title, dueDate, dateText, list, unknownList };
}
