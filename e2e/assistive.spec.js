import { expect, test } from "@playwright/test";
/** @import { Page } from "@playwright/test" */
import { api, createList, day, PASSWORD, registerPerson, signIn } from "./helpers";

// Tecnologías de apoyo (2026-12-09): la parte del protocolo manual (TESTING_FRONTEND §7) que se
// puede comprobar sin oír la voz ni mirar la pantalla. No sustituye a la prueba con NVDA.

/** @param {Page} page */
async function seed(page) {
  const list = await createList(page, "Trabajo de fin de grado");
  for (const [title, due] of /** @type {const} */ ([["Redactar la memoria", day(0)], ["Revisar la bibliografía", day(-2)], ["Preparar la defensa", day(5)]]))
    await api(page).post(`/lists/${list.id}/tasks`, { title, description: null, due_date: due, assignee_ids: [] });
  return list.id;
}

/** @param {number} id */
const PAGES = (id) => ["/", "/today", "/lists", `/lists/${id}`, "/invitations", "/notifications", "/stats", "/trash", "/settings"];

/**
 * Elemento enfocado: si tiene un indicador de foco visible y si está dentro de un diálogo abierto.
 *
 * @param {Page} page
 */
const focused = (page) =>
  page.evaluate(() => {
    const el = /** @type {HTMLElement | null} */ (document.activeElement);
    if (!el || el === document.body) return null;
    const cs = getComputedStyle(el);
    const w = /** @type {{ __lastFocus?: Element }} */ (/** @type {unknown} */ (window));
    const same = w.__lastFocus === el;
    w.__lastFocus = el;
    return {
      same,
      id: `${el.tagName}|${el.getAttribute("href") ?? ""}|${(el.getAttribute("aria-label") || el.innerText || "").trim().slice(0, 40)}`,
      ring: (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== "none",
      inDialog: !!el.closest("dialog[open]"),
    };
  });

test("solo teclado: entrar desde /login y recorrer el Inicio con Tab", async ({ page }) => {
  const person = await registerPerson(page.request, "teclado");
  await page.goto("/login");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
  await page.getByLabel(/correo/i).focus();
  await page.keyboard.type(person.email);
  await page.keyboard.press("Tab");
  await page.keyboard.type(PASSWORD);
  await page.keyboard.press("Enter");
  // /login también tiene un <h1>: se espera al del Inicio para no recorrer la página a medio cargar.
  await expect(page.getByRole("heading", { level: 1, name: `Hola, ${person.username}` })).toBeVisible();

  for (let i = 0; i < 45; i++) {
    await page.keyboard.press("Tab");
    const f = await focused(page);
    if (!f) continue; // el foco pasa por la barra del navegador
    expect(f.ring, `sin indicador de foco: ${f.id}`).toBe(true);
    expect(f.same, `el foco se ha quedado atascado en ${f.id}`).toBe(false);
  }
});

test("diálogo con teclado: el foco no sale, Esc lo cierra y vuelve al botón", async ({ page }) => {
  await signIn(page, "dialogo");
  await page.goto("/lists");
  const opener = page.getByRole("button", { name: "Nueva lista" });
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("dialog[open]")).toBeVisible();
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press("Tab");
    const f = await focused(page);
    if (f) expect(f.inDialog, `el foco salió del diálogo: ${f.id}`).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("zoom al 400 % (320 px): ninguna pantalla se sale a lo ancho", async ({ page }) => {
  await signIn(page, "zoom");
  const id = await seed(page);
  await page.setViewportSize({ width: 320, height: 256 });
  /** @type {string[]} */
  const wide = [];
  for (const path of PAGES(id)) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));
    if (r.sw > r.vw + 1) wide.push(`${path}: ${r.sw}px`);
  }
  expect(wide).toEqual([]);
});

test("espaciado de texto (WCAG 1.4.12): nada se corta ni se sale", async ({ page }) => {
  await signIn(page, "espacio");
  const id = await seed(page);
  /** @type {string[]} */
  const bad = [];
  for (const path of PAGES(id)) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.addStyleTag({ content: "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }" });
    const r = await page.evaluate(() => {
      const clipped = [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll("body *"))].filter((el) => {
        if (!el.innerText?.trim() || el.children.length > 0 || el.closest(".sr-only")) return false;
        const cs = getComputedStyle(el);
        const hides = [cs.overflow, cs.overflowX, cs.overflowY].includes("hidden");
        return hides && cs.textOverflow !== "ellipsis" && (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2);
      });
      return {
        wide: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        clipped: clipped.slice(0, 3).map((el) => el.innerText.slice(0, 30)),
      };
    });
    if (r.wide || r.clipped.length) bad.push(`${path}: ${r.wide ? "se sale a lo ancho " : ""}${r.clipped.join(", ")}`);
  }
  expect(bad).toEqual([]);
});

test("con «reducir movimiento» no hay animaciones", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signIn(page, "quieto");
  await seed(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const moving = await page.evaluate(() =>
    [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll("body *"))]
      .filter((el) => {
        const cs = getComputedStyle(el);
        return (cs.animationName !== "none" && parseFloat(cs.animationDuration) > 0.01) || parseFloat(cs.transitionDuration) > 0.01;
      })
      .map((el) => el.tagName),
  );
  expect(moving).toEqual([]);
});

test("estructura para lectores de pantalla: un h1, sin saltos de nivel y en español", async ({ page }) => {
  await signIn(page, "arbol");
  const id = await seed(page);
  /** @type {string[]} */
  const problems = [];
  for (const path of PAGES(id)) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const info = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      levels: [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll("h1,h2,h3,h4,h5,h6"))].filter((h) => h.offsetParent !== null).map((h) => Number(h.tagName[1])),
    }));
    if (info.lang !== "es") problems.push(`${path}: lang=${info.lang}`);
    if (info.levels.filter((l) => l === 1).length !== 1) problems.push(`${path}: no hay exactamente un h1`);
    info.levels.forEach((l, i) => { if (i > 0 && l > info.levels[i - 1] + 1) problems.push(`${path}: salta de h${info.levels[i - 1]} a h${l}`); });
  }
  expect(problems).toEqual([]);

  await page.goto(`/lists/${id}`);
  await page.getByRole("button", { name: "Kanban" }).click();
  const column = page.getByRole("region", { name: "Por hacer: 3" });
  await expect(column.getByRole("list")).toBeVisible();
  await expect(column.getByRole("listitem")).toHaveCount(3);
  // Los símbolos decorativos no forman parte del nombre que se oye.
  await expect(page.getByRole("link", { name: "Invitar", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Nueva tarea", exact: true })).toBeVisible();
});
