import { expect, test } from "@playwright/test";
import { api, createList, day, present, signIn } from "./helpers";

// En un móvil (390 px) ninguna pantalla debe desplazarse en horizontal:
// las tablas anchas se desplazan dentro de su panel.

test("las pantallas con sesión caben a lo ancho en un móvil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page, "mobile");
  const list = await createList(page, "Proyecto final");
  await api(page).post(`/lists/${list.id}/tasks`, {
    title: "Definir alcance del MVP",
    description: null,
    due_date: day(1),
    assignee_ids: [],
  });

  for (const url of ["/", "/lists", `/lists/${list.id}`, `/lists/${list.id}/participants`, "/invitations", "/notifications", "/settings", "/stats", "/trash"]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, url).toBeLessThanOrEqual(390);
  }
});

test("en el móvil se navega desde abajo, se busca arriba y «Más» abre el resto", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page, "pulgar");
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Principal" });
  await expect(nav).toHaveCount(1);
  const box = present(await nav.boundingBox(), "caja de la navegación");
  expect(Math.round(box.y + box.height)).toBe(844);

  await nav.getByRole("link", { name: "Hoy" }).click();
  await expect(page).toHaveURL(/\/today$/);
  await expect(nav.getByRole("link", { name: "Hoy" })).toHaveAttribute("aria-current", "page");

  await page.getByRole("banner").getByRole("button", { name: "Buscar o crear" }).click();
  await expect(page.getByRole("dialog", { name: "Buscar o crear" })).toBeVisible();
  await page.keyboard.press("Escape");

  const more = page.getByRole("dialog", { name: "Más opciones" });
  await nav.getByRole("button", { name: "Más" }).click();
  await more.getByRole("link", { name: "Ajustes" }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(more).toBeHidden();

  // El final de la página se puede leer: la barra no lo tapa.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const legal = present(
    await page.getByRole("navigation", { name: "Información legal" }).boundingBox(),
    "caja de Información legal",
  );
  expect(legal.y + legal.height).toBeLessThanOrEqual(present(await nav.boundingBox(), "caja de la navegación").y);

  await nav.getByRole("button", { name: "Más" }).click();
  await more.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/login/);
});
