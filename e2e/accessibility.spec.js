import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
/** @import { Page } from "@playwright/test" */
import { api, createList, day, signIn } from "./helpers";

// Accesibilidad y adaptación a pantallas (petición de la profesora, 2026-11-27): cada pantalla y
// diálogo, en modo claro y oscuro y a 360, 768 y 1366 px, pasa axe-core con las reglas de WCAG 2.0,
// 2.1 y 2.2 nivel A y AA, y nada se sale a lo ancho de la ventana.
const THEMES = /** @type {const} */ (["light", "dark"]);
const VIEWPORTS = [
  { name: "movil-360", width: 360, height: 740 },
  { name: "tableta-768", width: 768, height: 1024 },
  { name: "portatil-1366", width: 1366, height: 900 },
];

/**
 * @typedef {Object} Finding
 * @property {string} page
 * @property {string} theme
 * @property {string} viewport
 * @property {string} id
 * @property {string | null} impact
 * @property {string} help
 * @property {string[]} nodes
 */

/**
 * @param {Page} page
 * @param {string} label
 * @param {string} theme
 * @param {string} viewport
 * @param {Finding[]} findings
 * @param {string[]} overflow
 */
async function audit(page, label, theme, viewport, findings, overflow) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(150);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  for (const v of result.violations) {
    findings.push({
      page: label, theme, viewport, id: v.id, impact: v.impact ?? null, help: v.help,
      nodes: v.nodes.slice(0, 4).map((n) => `${n.target.join(" ")} :: ${(n.failureSummary ?? "").split("\n").slice(1, 2).join(" ").slice(0, 160)}`),
    });
  }
  const wide = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const offenders = [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll("body *"))]
      .filter((el) => el.getBoundingClientRect().right > vw + 1 && getComputedStyle(el).position !== "fixed")
      .filter((el) => getComputedStyle(el).position === "absolute" || !el.closest("[class*='overflow-x-auto'], [class*='overflow-auto']"))
      .slice(0, 3)
      .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ").slice(0, 3).join(".")}`);
    return { scroll: document.documentElement.scrollWidth > vw + 1, offenders };
  });
  if (wide.scroll) overflow.push(`${label} [${theme} ${viewport}] → ${wide.offenders.join(" | ")}`);
}

for (const theme of THEMES) {
  for (const vp of VIEWPORTS) {
    test(`WCAG 2.2 AA y sin desbordamiento: ${theme === "light" ? "claro" : "oscuro"}, ${vp.name}`, async ({ page, browser }) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.addInitScript((t) => localStorage.setItem("taskin-theme", t), theme);
      /** @type {Finding[]} */
      const findings = [];
      /** @type {string[]} */
      const overflow = [];
      /** @param {string} label */
      const run = (label) => audit(page, label, theme, vp.name, findings, overflow);

      for (const path of ["/", "/terminos", "/accesibilidad", "/login", "/register", "/forgot-password", "/reset-password?token=x", "/verify-email?token=x", "/account-deleted", "/no-existe"]) {
        await page.goto(path);
        await run(path.split("?")[0]);
      }

      // Datos: lista compartida con otra persona, tareas variadas, invitación pendiente y avisos.
      const me = await signIn(page, "a11y");
      const guestPage = await browser.newPage();
      const guest = await signIn(guestPage, "invitada");
      const list = await createList(page, "Trabajo de fin de grado");
      const inv = await /** @type {Promise<{ id: number }>} */ (api(page).post(`/lists/${list.id}/invitations`, { identifier: guest.username }));
      await api(guestPage).post(`/invitations/${inv.id}/accept`);
      /**
       * @param {string} title
       * @param {string | null} due
       * @param {number[]} [ids]
       */
      const mk = (title, due, ids = []) =>
        /** @type {Promise<{ id: number }>} */ (api(page).post(`/lists/${list.id}/tasks`, { title, description: "Detalle", due_date: due, assignee_ids: ids }));
      const t1 = await mk("Redactar la memoria", day(1), [me.id]);
      const t2 = await mk("Revisar la bibliografía", day(-2), [guest.id]);
      await mk("Ensayar la defensa", day(8), [me.id, guest.id]);
      await api(page).patch(`/tasks/${t1.id}`, { status: "in_progress" });
      await api(guestPage).patch(`/tasks/${t2.id}`, { status: "done" });
      const otherList = await createList(guestPage, "Viaje");
      await api(guestPage).post(`/lists/${otherList.id}/invitations`, { identifier: me.username });
      await api(guestPage).post(`/lists/${otherList.id}/tasks`, { title: "Billetes", description: null, due_date: day(3), assignee_ids: [] });
      const trashed = await mk("Borrador", null);
      await api(page).delete(`/tasks/${trashed.id}`);

      for (const path of ["/", "/today", "/lists", `/lists/${list.id}`, `/lists/${list.id}/tasks/new`, `/lists/${list.id}/tasks/${t1.id}`, `/lists/${list.id}/participants`, "/invitations", "/notifications", "/settings", "/stats", "/trash"]) {
        await page.goto(path);
        await run(path.replace(String(list.id), ":id").replace(String(t1.id), ":task"));
      }
      // Vistas Calendario y Kanban del detalle.
      for (const view of ["Calendario", "Kanban"]) {
        await page.goto(`/lists/${list.id}`);
        await page.getByRole("button", { name: view, exact: true }).first().click();
        await run(`/lists/:id (${view})`);
      }
      // Diálogos.
      await page.goto("/lists");
      await page.getByRole("button", { name: "Nueva lista" }).click();
      await run("diálogo Nueva lista");
      await page.goto(`/lists/${list.id}/tasks/${t1.id}`);
      await page.getByRole("button", { name: "Eliminar tarea" }).click();
      await run("diálogo Eliminar tarea");
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await page.keyboard.press("?");
      await run("diálogo Atajos");
      // Menú «Más» de la navegación inferior (móvil y tableta).
      if (vp.width < 1024) {
        await page.keyboard.press("Escape");
        await page.getByRole("navigation", { name: "Principal" }).getByRole("button", { name: /^Más/ }).click();
        await run("diálogo Más");
      }
      // Paleta Ctrl+K con resultados (crear, listas, tareas y pantallas).
      await page.keyboard.press("Escape");
      await page.keyboard.press("Control+k");
      await page.getByRole("combobox", { name: "Busca o escribe una tarea nueva" }).fill("re");
      await page.getByRole("dialog", { name: "Buscar o crear" }).getByRole("option").nth(1).waitFor();
      await run("paleta Ctrl+K");

      await guestPage.close();
      const report = findings.map((f) => `${f.page}: ${f.id} (${f.impact}) — ${f.help}\n    ${f.nodes.join("\n    ")}`);
      expect(report, "Infracciones de WCAG 2.2 AA").toEqual([]);
      expect(overflow, "Contenido que se sale a lo ancho").toEqual([]);
    });
  }
}
