import { expect, test } from "@playwright/test";
/** @import { Page } from "@playwright/test" */
import { signIn } from "./helpers";

// Paso 4 (2026-11-27): botón «Instalar TaskIn» (acceso directo en el escritorio). Chromium de las
// pruebas no envía `beforeinstallprompt` por sí solo, así que se simula como lo haría Chrome.

/** @param {Page} page */
async function offerInstall(page) {
  await page.evaluate(() => {
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt: async () => {
        (/** @type {{ __prompted: boolean }} */ (/** @type {unknown} */ (window))).__prompted = true;
      },
      userChoice: Promise.resolve({ outcome: /** @type {const} */ ("accepted") }),
    });
    window.dispatchEvent(event);
  });
}

test("el manifest y los iconos permiten instalar TaskIn", async ({ request }) => {
  const res = await request.get("/manifest.webmanifest");
  expect(res.ok()).toBe(true);
  const manifest = await res.json();
  expect(manifest).toMatchObject({ name: "TaskIn", display: "standalone", start_url: "/" });
  for (const icon of /** @type {{ src: string }[]} */ (manifest.icons)) {
    expect((await request.get(icon.src)).ok(), icon.src).toBe(true);
  }
});

test("el botón «Instalar TaskIn» aparece solo cuando el navegador lo permite", async ({ page }) => {
  await signIn(page, "instala");
  await page.goto("/settings");
  const main = page.getByRole("main");
  const sidebarButton = page.getByRole("complementary").getByRole("button", { name: "Instalar TaskIn" });

  // Sin aviso del navegador: instrucciones y ningún botón.
  await expect(main.getByText(/barra de direcciones|no instala|Safari/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Instalar TaskIn" })).toHaveCount(0);

  // Con aviso: botón en la barra lateral y en Ajustes; el clic abre el diálogo del navegador.
  await offerInstall(page);
  await expect(sidebarButton).toBeVisible();
  await main.getByRole("button", { name: "Instalar TaskIn" }).click();
  await expect.poll(() => page.evaluate(() => (/** @type {{ __prompted?: boolean }} */ (/** @type {unknown} */ (window))).__prompted)).toBe(true);
  // El aviso solo sirve una vez: los botones desaparecen.
  await expect(page.getByRole("button", { name: "Instalar TaskIn" })).toHaveCount(0);

  // Al terminar la instalación, Ajustes lo dice.
  await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
  await expect(page.getByText("Ya estás usando TaskIn como aplicación")).toBeVisible();
});
