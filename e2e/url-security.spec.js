import { expect, test } from "@playwright/test";
import { api, createList, signIn } from "./helpers";

// Paso 2 de seguridad (2026-11-27): cambiar a mano el identificador de la dirección no muestra
// nada de una lista o tarea ajena. Se comprueba lo que se ve y también todo lo que llega de la API.

const SECRET_LIST = "Plan secreto";
const SECRET_TASK = "Dato privado";
const SECRET_TEXT = "contenido-confidencial";

test("con identificadores ajenos o inventados en la dirección no se ve nada privado", async ({ page, browser }) => {
  // Dueña de los datos, en su propio navegador.
  const ownerPage = await browser.newPage();
  await signIn(ownerPage, "duena");
  const secret = await createList(ownerPage, SECRET_LIST);
  const task = await /** @type {Promise<{ id: number }>} */ (api(ownerPage).post(`/lists/${secret.id}/tasks`, {
    title: SECRET_TASK,
    description: SECRET_TEXT,
    due_date: null,
    assignee_ids: [],
  }));

  // Atacante con su propia lista.
  await signIn(page, "curiosa");
  const mine = await createList(page, "Mi lista");
  /** @type {string[]} */
  const leaked = [];
  page.on("response", async (response) => {
    if (!response.url().includes("/api/v1/")) return;
    const body = await response.text().catch(() => "");
    if ([SECRET_LIST, SECRET_TASK, SECRET_TEXT].some((s) => body.includes(s))) leaked.push(response.url());
  });

  const denied = [
    `/lists/${secret.id}`,
    `/lists/${secret.id}/participants`,
    `/lists/${secret.id}/tasks/new`,
    `/lists/${secret.id}/tasks/${task.id}`,
    // Su propia lista con la tarea ajena: tampoco.
    `/lists/${mine.id}/tasks/${task.id}`,
  ];
  for (const path of denied) {
    await page.goto(path);
    await expect(page.getByText(/no existe o no tienes acceso/).first(), path).toBeVisible();
    const text = await page.locator("main").innerText();
    for (const s of [SECRET_LIST, SECRET_TASK, SECRET_TEXT]) expect(text, `${path} muestra «${s}»`).not.toContain(s);
  }

  // Identificadores imposibles: la página 404 de TaskIn. El identificador se lee dentro de Suspense,
  // así que la respuesta ya ha empezado y el código HTTP queda en 200 (lo documenta Next.js).
  for (const path of ["/lists/abc", "/lists/0", "/lists/-1", "/lists/99999999999", `/lists/${mine.id}/tasks/abc`]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: "Página no encontrada" }), path).toBeVisible();
  }

  expect(leaked, "respuestas de la API con datos ajenos").toEqual([]);

  // Y la dueña sí lo ve todo.
  await ownerPage.goto(`/lists/${secret.id}/tasks/${task.id}`);
  await expect(ownerPage.getByLabel("Título *")).toHaveValue(SECRET_TASK);
  await ownerPage.close();
});
