/** @import { ListSummary, ListType } from "@/types/api" */

/** @type {Record<ListType, string>} */
export const LIST_TYPE_LABEL = { personal: "Personal", shared: "Compartida" };

/**
 * «1 tarea», «3 tareas»…
 *
 * @param {number} count
 * @param {string} singular
 */
export function plural(count, singular, pluralForm = `${singular}s`) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/**
 * Porcentaje de tareas hechas, redondeado. Una lista vacía cuenta como 0 %.
 *
 * @param {ListSummary} list
 */
export function progress(list) {
  return list.task_count ? Math.round((list.done_count / list.task_count) * 100) : 0;
}

/**
 * Descripción que se muestra en la tarjeta.
 *
 * @param {ListSummary} list
 */
export function listDescription(list) {
  if (list.description) return list.description;
  if (list.is_default) return "Tus tareas que no pertenecen a otra lista.";
  return "Sin descripción.";
}

/**
 * Compara sin distinguir mayúsculas ni tildes («lucia» encuentra «Lucía»).
 *
 * @param {string} text
 */
export function normalize(text) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}
