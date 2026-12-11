import { expect } from "@playwright/test";
/** @import { APIRequestContext, Page } from "@playwright/test" */

/** URL de la API y del frontend de pruebas (las fija playwright.config.js). */
export const API = process.env.E2E_API_URL ?? "http://localhost:8100/api/v1";
export const WEB = process.env.E2E_WEB_URL ?? "http://localhost:3100";

/** El backend exige Origin = FRONTEND_ORIGIN en POST, PATCH y DELETE (CSRF). */
const headers = { Origin: WEB };

export const PASSWORD = "contraseña-e2e-1234";

/**
 * @typedef {Object} Person
 * @property {number} id
 * @property {string} username
 * @property {string} email
 */

/**
 * Nombre único y corto (usuario de hasta 50 caracteres).
 *
 * @param {string} prefix
 * @returns {string}
 */
export function unique(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * @template T
 * @param {APIRequestContext} request
 * @param {"GET" | "POST" | "PATCH" | "DELETE"} method
 * @param {string} path
 * @param {unknown} [data]
 */
async function call(request, method, path, data) {
  const response = await request.fetch(`${API}${path}`, { method, headers, data });
  expect(response.ok(), `${method} ${path} → ${response.status()} ${await response.text()}`).toBeTruthy();
  return /** @type {T} */ (response.status() === 204 ? undefined : await response.json());
}

/**
 * Registra una persona por la API (sin sesión).
 *
 * @param {APIRequestContext} request
 * @returns {Promise<Person>}
 */
export async function registerPerson(request, prefix = "e2e") {
  const username = unique(prefix);
  return /** @type {Promise<Person>} */ (call(request, "POST", "/auth/register", {
    username,
    email: `${username}@example.com`,
    password: PASSWORD,
  }));
}

/**
 * Registra a alguien e inicia su sesión en el navegador de `page`: la
 * petición de login comparte las cookies con la página.
 *
 * @param {Page} page
 * @returns {Promise<Person>}
 */
export async function signIn(page, prefix = "e2e") {
  const person = await registerPerson(page.request, prefix);
  await call(page.request, "POST", "/auth/login", { email: person.email, password: PASSWORD });
  return person;
}

/**
 * Atajos de la API con la sesión de `page`, para preparar datos.
 *
 * @param {Page} page
 */
export function api(page) {
  const r = page.request;
  return {
    /**
     * @template T
     * @param {string} path
     */
    get: (path) => /** @type {Promise<T>} */ (call(r, "GET", path)),
    /**
     * @template T
     * @param {string} path
     * @param {unknown} [data]
     */
    post: (path, data) => /** @type {Promise<T>} */ (call(r, "POST", path, data)),
    /**
     * @template T
     * @param {string} path
     * @param {unknown} data
     */
    patch: (path, data) => /** @type {Promise<T>} */ (call(r, "PATCH", path, data)),
    /** @param {string} path */
    delete: (path) => /** @type {Promise<void>} */ (call(r, "DELETE", path)),
  };
}

/**
 * @typedef {Object} ListSummary
 * @property {number} id
 * @property {string} name
 * @property {boolean} is_default
 */

/**
 * Devuelve el valor si existe; si es null o undefined, la prueba falla con `what`.
 *
 * @template T
 * @param {T} value
 * @param {string} what
 * @returns {NonNullable<T>}
 */
export function present(value, what) {
  if (value === null || value === undefined) throw new Error(`No se encontró: ${what}`);
  return value;
}

/**
 * @param {Page} page
 * @returns {Promise<number>}
 */
export async function defaultListId(page) {
  const lists = await /** @type {Promise<ListSummary[]>} */ (api(page).get("/lists"));
  return present(lists.find((l) => l.is_default), "lista por defecto").id;
}

/**
 * @param {Page} page
 * @param {string} name
 * @param {"personal" | "shared"} [listType]
 */
export async function createList(page, name, listType = "shared") {
  return /** @type {Promise<{ id: number; name: string }>} */ (api(page).post("/lists", { name, description: null, list_type: listType }));
}

/**
 * Fecha `AAAA-MM-DD` a `days` días de hoy (hora local).
 *
 * @param {number} days
 * @returns {string}
 */
export function day(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
