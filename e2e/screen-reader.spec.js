import { expect, test } from "@playwright/test";
import { api, createList, day, signIn } from "./helpers";

// Uso sin ver la pantalla (2026-12-03): lo que axe-core no puede comprobar. Solo teclado y anuncios.

test("el primer Tab salta al contenido", async ({ page }) => {
  await signIn(page, "salto");
  await page.goto("/lists");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Saltar al contenido" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

test("el título de la pestaña dice el nombre de la lista y de la tarea", async ({ page }) => {
  await signIn(page, "titulo");
  const list = await createList(page, "Biología");
  const task = await /** @type {Promise<{ id: number }>} */ (api(page).post(`/lists/${list.id}/tasks`, { title: "Estudiar el tema 4", description: null, due_date: null, assignee_ids: [] }));
  await page.goto(`/lists/${list.id}`);
  await expect(page).toHaveTitle("Biología · TaskIn");
  await page.goto(`/lists/${list.id}/tasks/${task.id}`);
  await expect(page).toHaveTitle("Estudiar el tema 4 · TaskIn");
});

test("cambiar el estado se anuncia y el foco no se pierde, tampoco en el Kanban", async ({ page }) => {
  await signIn(page, "foco");
  const list = await createList(page, "Equipo");
  await api(page).post(`/lists/${list.id}/tasks`, { title: "Maquetar", description: null, due_date: null, assignee_ids: [] });
  await page.goto(`/lists/${list.id}`);
  const status = page.getByLabel("Estado de «Maquetar»");
  const live = page.getByRole("status", { name: "Avisos para lectores de pantalla" });

  await status.focus();
  await status.selectOption("En progreso");
  await expect(live).toHaveText("«Maquetar»: En progreso.");
  await expect(status).toBeFocused();

  await page.getByRole("button", { name: "Kanban" }).click();
  await status.focus();
  await status.selectOption("Hecha");
  await expect(page.getByRole("region", { name: "Hecha: 1" }).getByLabel("Estado de «Maquetar»")).toBeFocused();
});

test("en «Hoy», al completar una tarea el foco la sigue a «Completadas hoy»", async ({ page }) => {
  await signIn(page, "sigue");
  const list = await createList(page, "Casa", "personal");
  await api(page).post(`/lists/${list.id}/tasks`, { title: "Barrer", description: null, due_date: day(0), assignee_ids: [] });
  await page.goto("/today");
  await page.getByRole("button", { name: "Completar «Barrer»" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Marcar «Barrer» como pendiente" })).toBeFocused();
});

test("al filtrar se anuncia cuántas tareas quedan", async ({ page }) => {
  await signIn(page, "filtro");
  const list = await createList(page, "Equipo");
  for (const title of ["Maquetar", "Revisar"])
    await api(page).post(`/lists/${list.id}/tasks`, { title, description: null, due_date: null, assignee_ids: [] });
  await page.goto(`/lists/${list.id}`);
  const live = page.getByRole("status", { name: "Avisos para lectores de pantalla" });
  await page.getByLabel("Filtrar por responsable").selectOption("Sin responsable");
  await expect(live).toHaveText("2 tareas con estos filtros.");
  await page.getByRole("group", { name: "Filtrar por estado" }).getByRole("button", { name: "Hecha" }).click();
  await expect(live).toHaveText("0 tareas con estos filtros.");
});

test("el calendario dice con texto lo que se ve por el color", async ({ page }) => {
  await signIn(page, "color");
  const list = await createList(page, "Equipo");
  await api(page).post(`/lists/${list.id}/tasks`, { title: "Informe", description: null, due_date: day(-1), assignee_ids: [] });
  await page.goto(`/lists/${list.id}`);
  await page.getByRole("button", { name: "Calendario", exact: true }).click();
  // Si ayer fue el mes pasado, hay que ir a él.
  if (day(-1).slice(0, 7) !== day(0).slice(0, 7)) await page.getByRole("button", { name: "Mes anterior" }).click();
  await expect(page.getByRole("link", { name: "Informe (vencida)" })).toBeVisible();
});

test("los errores de un formulario llevan el foco al primer campo que falla", async ({ page }) => {
  await page.goto("/register");
  await page.getByRole("button", { name: /Crear/ }).click();
  await expect(page.locator("form [aria-invalid='true']").first()).toBeFocused();
});

test("los atajos de una sola tecla se pueden desactivar y Ctrl+K sigue", async ({ page }) => {
  await signIn(page, "atajos");
  await page.goto("/settings");
  const toggle = page.getByRole("switch", { name: "Atajos de una sola tecla" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await page.keyboard.press("?");
  await expect(page.getByRole("dialog", { name: "Atajos de teclado" })).toBeHidden();
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog", { name: "Buscar o crear" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  await page.keyboard.press("?");
  await expect(page.getByRole("dialog", { name: "Atajos de teclado" })).toBeVisible();
});
