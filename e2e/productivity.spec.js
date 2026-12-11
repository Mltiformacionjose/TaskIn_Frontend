import { expect, test } from "@playwright/test";
/** @import { Page } from "@playwright/test" */
import { api, createList, day, signIn } from "./helpers";

// Mejoras del 2026-12-01: paleta Ctrl+K (buscar, ir y crear escribiendo), vista «Hoy», primeros
// pasos en el Inicio y el detalle al completar una tarea.

/**
 * @typedef {Object} Task
 * @property {number} id
 * @property {string} title
 * @property {string | null} due_date
 * @property {number} list_id
 */

/** @param {Page} page */
const palette = (page) => page.getByRole("dialog", { name: "Buscar o crear" });

/** @param {Page} page */
async function openPalette(page) {
  await page.keyboard.press("Control+k");
  await expect(palette(page)).toBeVisible();
}

test("Ctrl+K crea una tarea escribiendo, con fecha y lista, y el Inicio la muestra al momento", async ({ page }) => {
  await signIn(page, "paleta");
  const casa = await createList(page, "Casa", "personal");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await openPalette(page);
  await page.getByRole("combobox", { name: "Busca o escribe una tarea nueva" }).fill("Comprar pan mañana #Casa");
  const create = palette(page).getByRole("option", { name: /Crear la tarea «Comprar pan»/ });
  await expect(create).toContainText("en «Casa»");
  await expect(create).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Enter");

  await expect(page.getByText("Tarea «Comprar pan» creada en «Casa».")).toBeVisible();
  const tasks = await /** @type {Promise<Task[]>} */ (api(page).get(`/lists/${casa.id}/tasks`));
  expect(tasks.map((t) => [t.title, t.due_date])).toEqual([["Comprar pan", day(1)]]);
  // El panel «Mis tareas» del Inicio se actualiza sin recargar.
  await expect(page.getByRole("link", { name: "Comprar pan" }).first()).toBeVisible();
});

test("la paleta busca tareas de mis listas, va a pantallas y se maneja con el teclado", async ({ page }) => {
  await signIn(page, "busca");
  const list = await createList(page, "Oficina", "personal");
  const task = await /** @type {Promise<Task>} */ (api(page).post(`/lists/${list.id}/tasks`, {
    title: "Revisar el contrato",
    description: null,
    due_date: null,
    assignee_ids: [],
  }));
  await page.goto("/lists");

  // También se abre con el botón de la barra lateral.
  await page.getByRole("button", { name: "Buscar o crear" }).click();
  const input = page.getByRole("combobox", { name: "Busca o escribe una tarea nueva" });
  await input.fill("contrato");
  await expect(palette(page).getByRole("option", { name: /Revisar el contrato/ })).toBeVisible();
  // ↓ salta de «Crear la tarea…» al primer resultado.
  await page.keyboard.press("ArrowDown");
  await expect(palette(page).getByRole("option", { name: /Revisar el contrato/ })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/lists/${list.id}/tasks/${task.id}$`));

  await openPalette(page);
  await input.fill("estad");
  await palette(page).getByRole("option", { name: "Estadísticas" }).click();
  await expect(page).toHaveURL(/\/stats$/);

  // Una lista que exige fecha no deja crear sin ella.
  await api(page).post("/lists", { name: "Entregas", description: null, list_type: "personal", due_date_required: true });
  await openPalette(page);
  await input.fill("Práctica 4 #entregas");
  await expect(palette(page).getByRole("option", { name: /Crear la tarea/ })).toHaveAttribute("aria-disabled", "true");
  await expect(palette(page).getByRole("option", { name: /Crear la tarea/ })).toContainText("exige fecha");
  await page.keyboard.press("Escape");
  await expect(palette(page)).toBeHidden();
});

test("«Hoy» reúne lo vencido, lo de hoy y lo que está en curso, y se completa con un clic", async ({ page }) => {
  await signIn(page, "hoy");
  const list = await createList(page, "Estudios", "personal");
  /**
   * @param {string} title
   * @param {string | null} due
   */
  const mk = (title, due) =>
    /** @type {Promise<Task>} */ (api(page).post(`/lists/${list.id}/tasks`, { title, description: null, due_date: due, assignee_ids: [] }));
  await mk("Atrasada", day(-2));
  await mk("Para hoy", day(0));
  const ongoing = await mk("En marcha", day(5));
  await mk("Más adelante", day(9));
  await api(page).patch(`/tasks/${ongoing.id}`, { status: "in_progress" });

  await page.goto("/today");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hoy");
  /** @param {string} name */
  const section = (name) => page.locator("section").filter({ has: page.getByRole("heading", { name, exact: true }) });
  await expect(section("Vencidas")).toContainText("Atrasada");
  await expect(section("Para hoy")).toContainText("Para hoy");
  await expect(section("En curso")).toContainText("En marcha");
  await expect(page.getByText("Más adelante")).toHaveCount(0);

  await page.getByRole("button", { name: "Completar «Para hoy»" }).click();
  await expect(page.getByRole("status").filter({ hasText: /Hecho|Una menos|Buen trabajo|Completada/ })).toBeVisible();
  await expect(section("Completadas hoy")).toContainText("Para hoy");

  // Añadir escribiendo: sin fecha, es para hoy.
  await page.getByLabel("Añadir una tarea").fill("Llamar al dentista #Estudios");
  await expect(page.getByText("Se creará «Llamar al dentista»")).toBeVisible();
  await page.getByRole("button", { name: "Añadir", exact: true }).click();
  await expect(section("Para hoy")).toContainText("Llamar al dentista");
});

test("los primeros pasos del Inicio se marcan solos y se pueden ocultar", async ({ page }) => {
  await signIn(page, "nuevo");
  await page.goto("/");
  const welcome = page.getByRole("region", { name: "Primeros pasos en TaskIn" });
  await expect(welcome).toContainText("0 de 4 hechos");

  await createList(page, "Proyecto", "personal");
  await page.reload();
  await expect(welcome).toContainText("1 de 4 hechos");
  await expect(welcome.getByText("Crea una lista para un proyecto o un tema (hecho)")).toBeAttached();

  await welcome.getByRole("button", { name: "Ocultar" }).click();
  await expect(welcome).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("region", { name: "Primeros pasos en TaskIn" })).toHaveCount(0);
});
