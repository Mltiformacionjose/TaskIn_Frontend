"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef } from "react";
/** @import { ReactNode } from "react" */
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { shortcutsEnabled } from "@/lib/shortcuts";
import { errorMessage } from "@/services/errors";
import { getLists } from "@/services/lists";
import styles from "./keyboard-shortcuts.module.css";

/**
 * «g» seguida de una tecla: ir a una pantalla.
 *
 * @type {Record<string, { href: string; label: string }>}
 */
const GO_TO = {
  i: { href: "/", label: "Inicio" },
  h: { href: "/today", label: "Hoy" },
  l: { href: "/lists", label: "Mis listas" },
  e: { href: "/stats", label: "Estadísticas" },
  v: { href: "/invitations", label: "Invitaciones" },
  n: { href: "/notifications", label: "Notificaciones" },
  p: { href: "/trash", label: "Papelera" },
  a: { href: "/settings", label: "Ajustes" },
};

/** Tiempo para pulsar la segunda tecla tras «g». */
const SEQUENCE_MS = 1500;

/**
 * No se interfiere con la escritura ni con los diálogos abiertos.
 *
 * @param {KeyboardEvent} event
 * @returns {boolean}
 */
function shouldIgnore(event) {
  if (!shortcutsEnabled()) return true;
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return true;
  const target = /** @type {HTMLElement | null} */ (event.target);
  if (target?.closest("input, textarea, select, [contenteditable='true']")) return true;
  return document.querySelector("dialog[open]") !== null;
}

/**
 * Mejora 11: atajos de teclado en las pantallas con sesión.
 * `?` ayuda · `n` nueva tarea · `/` buscar · `g` + tecla para ir a una pantalla.
 */
export function KeyboardShortcuts() {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const dialogRef = useRef(/** @type {HTMLDialogElement | null} */ (null));
  const titleId = useId();
  const pendingG = useRef(/** @type {number | null} */ (null));

  useEffect(() => {
    const newTask = async () => {
      // En el detalle de una lista, la tarea va a esa lista; si no, a «Mis tareas».
      const inList = pathname.match(/^\/lists\/(\d+)$/);
      if (inList) return router.push(`/lists/${inList[1]}/tasks/new`);
      try {
        const lists = await getLists();
        const target = lists.find((l) => l.is_default) ?? lists[0];
        if (target) router.push(`/lists/${target.id}/tasks/new`);
      } catch (error) {
        toast.show({ message: errorMessage(error) });
      }
    };

    /** @param {KeyboardEvent} event */
    const onKeyDown = (event) => {
      if (shouldIgnore(event)) return;
      const key = event.key;

      if (pendingG.current !== null) {
        window.clearTimeout(pendingG.current);
        pendingG.current = null;
        const destination = GO_TO[key.toLowerCase()];
        if (destination) {
          event.preventDefault();
          router.push(destination.href);
        }
        return;
      }

      if (key === "?") {
        event.preventDefault();
        dialogRef.current?.showModal();
      } else if (key === "g") {
        pendingG.current = window.setTimeout(() => {
          pendingG.current = null;
        }, SEQUENCE_MS);
      } else if (key === "n") {
        event.preventDefault();
        void newTask();
      } else if (key === "/") {
        const search = /** @type {HTMLInputElement | null} */ (document.querySelector("main input[type='search']"));
        if (search) {
          event.preventDefault();
          search.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (pendingG.current !== null) window.clearTimeout(pendingG.current);
    };
  }, [pathname, router, toast]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={styles.dialog}
    >
      <h2 id={titleId} className={styles.title}>
        Atajos de teclado
      </h2>
      <dl className={styles.list}>
        <Shortcut keys={["Ctrl", "K"]}>Buscar, ir a una pantalla o crear una tarea escribiendo</Shortcut>
        <Shortcut keys={["n"]}>Nueva tarea (en la lista abierta o en «Mis tareas»)</Shortcut>
        <Shortcut keys={["/"]}>Ir al buscador de la pantalla, si lo hay</Shortcut>
        {Object.entries(GO_TO).map(([key, { label }]) => (
          <Shortcut key={key} keys={["g", key]}>
            Ir a {label}
          </Shortcut>
        ))}
        <Shortcut keys={["?"]}>Mostrar esta ayuda</Shortcut>
        <Shortcut keys={["Esc"]}>Cerrar un diálogo</Shortcut>
      </dl>
      <p className={styles.note}>No funcionan mientras escribes en un campo. Los de una sola tecla se desactivan en Ajustes → Accesibilidad.</p>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => dialogRef.current?.close()}>
          Cerrar
        </Button>
      </div>
    </dialog>
  );
}

/** @param {{ keys: string[]; children: ReactNode }} props */
function Shortcut({ keys, children }) {
  return (
    <>
      <dt className={styles.keys}>
        {keys.map((k, i) => (
          <kbd key={i} className={styles.kbd}>
            {k}
          </kbd>
        ))}
      </dt>
      <dd className={styles.description}>{children}</dd>
    </>
  );
}
