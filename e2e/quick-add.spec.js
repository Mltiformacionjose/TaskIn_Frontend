import { expect, test } from "@playwright/test";
import { parseQuickAdd } from "../src/lib/quick-add";

// Añadir rápido escribiendo (2026-12-01): el intérprete, sin navegador. Hoy = lunes 30/11/2026.
const TODAY = new Date(2026, 10, 30);
const LISTS = [
  { id: 1, name: "Mis tareas", is_default: true },
  { id: 2, name: "Casa", is_default: false },
  { id: 3, name: "Trabajo de fin de grado", is_default: false },
  { id: 4, name: "Trabajo extra", is_default: false },
];
/** @param {string} text */
const parse = (text) => parseQuickAdd(text, LISTS, TODAY);

test("título, fecha y lista del ejemplo de la portada", () => {
  expect(parse("Comprar pan mañana #Casa")).toEqual({
    title: "Comprar pan",
    dueDate: "2026-12-01",
    dateText: "mañana",
    list: LISTS[1],
    unknownList: null,
  });
});

test("fechas relativas y días de la semana", () => {
  /** @type {[string, string][]} */
  const cases = [
    ["Llamar hoy", "2026-11-30"],
    ["Llamar pasado mañana", "2026-12-02"],
    ["Llamar el viernes", "2026-12-04"],
    ["Llamar el lunes", "2026-12-07"], // hoy es lunes: el de la semana que viene
    ["Llamar el miércoles", "2026-12-02"],
    ["Llamar el miercoles", "2026-12-02"],
    ["Llamar en 3 días", "2026-12-03"],
    ["Llamar dentro de dos semanas", "2026-12-14"],
    ["Llamar la próxima semana", "2026-12-07"],
  ];
  for (const [text, date] of cases) {
    const result = parse(text);
    expect(result.dueDate, text).toBe(date);
    expect(result.title, text).toBe("Llamar");
  }
});

test("fechas concretas: las ya pasadas van al año o al mes siguiente", () => {
  expect(parse("Entregar 15/12").dueDate).toBe("2026-12-15");
  expect(parse("Entregar 15/12/2027").dueDate).toBe("2027-12-15");
  expect(parse("Entregar 3/1").dueDate).toBe("2027-01-03");
  expect(parse("Entregar 15 de diciembre").dueDate).toBe("2026-12-15");
  expect(parse("Entregar 20 ene").dueDate).toBe("2027-01-20");
  expect(parse("Entregar el 5").dueDate).toBe("2026-12-05");
  expect(parse("Entregar el 30").dueDate).toBe("2026-11-30");
  expect(parse("Entregar 31/02").dueDate).toBeNull();
});

test("«por la mañana» no es una fecha, y las palabras con números se respetan", () => {
  expect(parse("Correr por la mañana")).toMatchObject({ title: "Correr por la mañana", dueDate: null });
  expect(parse("Leer el tema 3")).toMatchObject({ title: "Leer el tema 3", dueDate: null });
  expect(parse("Repasar el 2º capítulo")).toMatchObject({ dueDate: null });
});

test("la lista: exacta, por el principio del nombre o por defecto", () => {
  expect(parse("Memoria #trabajo_de_fin").list?.id).toBe(3);
  expect(parse("Memoria #trabajodefindegrado").list?.id).toBe(3);
  expect(parse("Sin lista").list?.id).toBe(1);
  // «#trabajo» encaja con dos listas: no se elige ninguna.
  expect(parse("Memoria #trabajo")).toMatchObject({ list: null, unknownList: "trabajo", title: "Memoria" });
  expect(parse("Algo #nada")).toMatchObject({ list: null, unknownList: "nada" });
});
