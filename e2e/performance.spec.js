import { expect, test } from "@playwright/test";
/** @import { Page } from "@playwright/test" */
import { api, createList, day, signIn } from "./helpers";

// Paso 3 (2026-11-27): cada petición a la API cuesta un viaje hasta la base (con Neon, 100–400 ms
// desde un equipo en España). Estas pruebas evitan que vuelvan las peticiones repetidas.

/**
 * @param {Page} page
 * @param {() => Promise<unknown>} action
 * @returns {Promise<string[]>}
 */
async function apiRequests(page, action) {
  /** @type {string[]} */
  const seen = [];
  /** @param {import("@playwright/test").Request} r */
  const onRequest = (r) => {
    if (r.url().includes("/api/v1/")) seen.push(`${r.method()} ${new URL(r.url()).pathname}`);
  };
  page.on("request", onRequest);
  await action();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(300);
  page.off("request", onRequest);
  return seen;
}

/** @param {string[]} urls */
const duplicates = (urls) => urls.filter((u, i) => urls.indexOf(u) !== i);

test("ninguna pantalla pide dos veces lo mismo al cargar", async ({ page }) => {
  const me = await signIn(page, "rapida");
  const list = await createList(page, "Trabajo");
  await api(page).post(`/lists/${list.id}/tasks`, { title: "Una", description: null, due_date: day(1), assignee_ids: [me.id] });
  for (const path of ["/", "/lists", `/lists/${list.id}`, "/notifications", "/invitations", "/stats", "/settings", "/trash"]) {
    const urls = await apiRequests(page, () => page.goto(path));
    expect(duplicates(urls), `${path}: ${urls.join(" | ")}`).toEqual([]);
  }
});

test("navegar no vuelve a pedir los contadores de la barra en cada clic", async ({ page }) => {
  await signIn(page, "rapida");
  await createList(page, "Trabajo");
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const nav = page.getByRole("navigation", { name: "Principal" });
  const urls = await apiRequests(page, () => nav.getByRole("link", { name: "Mis listas" }).click());
  expect(urls).toEqual(["GET /api/v1/lists"]);
});
