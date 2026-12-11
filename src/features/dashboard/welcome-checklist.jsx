"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { openCommandPalette, PALETTE_USED_KEY } from "@/features/command-palette/command-palette";
/** @import { ListSummary } from "@/types/api" */
import shared from "@/styles/shared.module.css";
import styles from "./welcome-checklist.module.css";

/** Se guarda en este navegador, como el tema: no es un dato de la cuenta. */
const DISMISSED_KEY = "taskin-welcome-dismissed";

/**
 * @param {string} key
 * @returns {boolean}
 */
function readFlag(key) {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

/**
 * Primeros pasos (2026-12-01): una guía breve en el Inicio para quien empieza. Cada paso se marca
 * solo con los datos reales (sus listas y tareas) y se puede ocultar. Solo se monta en el navegador,
 * después de cargar los datos: leer localStorage aquí no descuadra la hidratación.
 *
 * @param {{ lists: ListSummary[] }} props
 */
export function WelcomeChecklist({ lists }) {
  const [dismissed, setDismissed] = useState(() => readFlag(DISMISSED_KEY));
  if (dismissed) return null;

  const defaultList = lists.find((l) => l.is_default);
  const steps = [
    {
      done: lists.some((l) => l.task_count > 0),
      title: "Crea tu primera tarea",
      action: defaultList ? (
        <Link href={`/lists/${defaultList.id}/tasks/new`} className={shared.link}>
          Crear una tarea
        </Link>
      ) : null,
    },
    {
      done: lists.some((l) => !l.is_default),
      title: "Crea una lista para un proyecto o un tema",
      action: (
        <Link href="/lists" className={shared.link}>
          Ir a Mis listas
        </Link>
      ),
    },
    {
      done: lists.some((l) => l.member_count > 1),
      title: "Comparte una lista e invita a alguien",
      action: <span className={styles.muted}>Crea una lista compartida y pulsa «Invitar»</span>,
    },
    {
      done: readFlag(PALETTE_USED_KEY),
      title: "Prueba a crear escribiendo: pulsa Ctrl+K y escribe «Comprar pan mañana»",
      action: (
        <button type="button" onClick={openCommandPalette} className={styles.linkButton}>
          Abrir la paleta
        </button>
      ),
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const hide = () => {
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // Sin localStorage: se oculta solo hasta recargar.
    }
    setDismissed(true);
  };

  return (
    <section aria-labelledby="welcome-title" className={styles.checklist}>
      <div className={styles.header}>
        <div>
          <h2 id="welcome-title" className={styles.title}>
            {doneCount === steps.length ? "¡Ya lo dominas!" : "Primeros pasos en TaskIn"}
          </h2>
          <p className={styles.subtitle}>
            {doneCount} de {steps.length} hechos
          </p>
        </div>
        <Button variant="ghost" onClick={hide}>
          Ocultar
        </Button>
      </div>
      <div
        role="progressbar"
        aria-label="Primeros pasos completados"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={doneCount}
        className={styles.progress}
      >
        <div className={styles.progressBar} style={{ width: `${(doneCount / steps.length) * 100}%` }} />
      </div>
      <ol className={styles.steps}>
        {steps.map((step) => (
          <li key={step.title} className={styles.step}>
            <span
              aria-hidden="true"
              className={cn(
                styles.check,
                step.done ? styles.checkDone : styles.checkTodo,
              )}
            >
              {step.done ? "✓" : ""}
            </span>
            <span className={step.done ? styles.stepDone : styles.stepTodo}>
              {step.title}
              <span className="sr-only">{step.done ? " (hecho)" : " (pendiente)"}</span>
            </span>
            {!step.done && step.action && <span className={styles.stepAction}>{step.action}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
