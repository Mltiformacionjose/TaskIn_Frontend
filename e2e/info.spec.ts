import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

// Términos de uso y accesibilidad (2026-12-01): páginas orientativas, enlazadas desde el inicio de
// sesión, el registro, la portada y el pie de las pantallas con sesión.

test("los términos y la accesibilidad se abren desde el inicio de sesión y avisan de que son orientativos", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "términos de uso" }).first().click();
  await expect(page).toHaveURL(/\/terminos$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Términos de uso");
  await expect(page.getByText("Texto orientativo.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Eliminar tu cuenta" })).toBeVisible();

  await page.getByRole("navigation", { name: "Información legal" }).getByRole("link", { name: "Accesibilidad" }).click();
  await expect(page).toHaveURL(/\/accesibilidad$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Accesibilidad");
  await expect(page.getByText("Objetivo: WCAG 2.2, nivel AA.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Limitaciones conocidas" })).toBeVisible();
});

test("la portada, el registro y las pantallas con sesión enlazan a los términos", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Términos de uso" })).toBeVisible();
  await page.goto("/register");
  await expect(page.getByRole("link", { name: "términos de uso" }).first()).toHaveAttribute("href", "/terminos");

  await signIn(page, "legal");
  await page.goto("/");
  const legal = page.getByRole("navigation", { name: "Información legal" });
  await expect(legal.getByRole("link", { name: "Términos de uso" })).toHaveAttribute("href", "/terminos");
  await expect(legal.getByRole("link", { name: "Accesibilidad" })).toHaveAttribute("href", "/accesibilidad");
});
