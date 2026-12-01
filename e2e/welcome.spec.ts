import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

// Portada para visitantes (2026-12-01): `/` sin sesión explica TaskIn e invita a registrarse
// (src/proxy.ts); con sesión, `/` sigue siendo el Inicio.

test("sin sesión, / muestra la portada y lleva a crear una cuenta", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tus tareas y las de tu equipo, en un solo sitio");
  await expect(page.getByRole("heading", { name: "Qué puedes hacer con TaskIn" })).toBeVisible();
  // Solo se ve la captura del tema activo.
  await expect(page.getByRole("img", { name: /Pantalla de Inicio de TaskIn/ }).filter({ visible: true })).toHaveCount(1);

  await page.getByRole("main").getByRole("link", { name: "Crear una cuenta" }).first().click();
  await expect(page).toHaveURL(/\/register$/);
  await page.goBack();
  await page.getByRole("link", { name: "Ya tengo cuenta" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("con sesión, / sigue siendo el Inicio", async ({ page }) => {
  const me = await signIn(page, "portada");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Hola, ${me.username}`);
  await expect(page.getByText("Qué puedes hacer con TaskIn")).toHaveCount(0);
});
