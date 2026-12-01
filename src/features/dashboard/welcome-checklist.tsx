"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { openCommandPalette, PALETTE_USED_KEY } from "@/features/command-palette/command-palette";
import type { ListSummary } from "@/types/api";

/** Se guarda en este navegador, como el tema: no es un dato de la cuenta. */
const DISMISSED_KEY = "taskin-welcome-dismissed";

function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

const LINK = "text-accent-text underline underline-offset-2 hover:decoration-2";

/**
 * Primeros pasos (2026-12-01): una guía breve en el Inicio para quien empieza. Cada paso se marca
 * solo con los datos reales (sus listas y tareas) y se puede ocultar. Solo se monta en el navegador,
 * después de cargar los datos: leer localStorage aquí no descuadra la hidratación.
 */
export function WelcomeChecklist({ lists }: { lists: ListSummary[] }) {
  const [dismissed, setDismissed] = useState(() => readFlag(DISMISSED_KEY));
  if (dismissed) return null;

  const defaultList = lists.find((l) => l.is_default);
  const steps = [
    {
      done: lists.some((l) => l.task_count > 0),
      title: "Crea tu primera tarea",
      action: defaultList ? (
        <Link href={`/lists/${defaultList.id}/tasks/new`} className={LINK}>
          Crear una tarea
        </Link>
      ) : null,
    },
    {
      done: lists.some((l) => !l.is_default),
      title: "Crea una lista para un proyecto o un tema",
      action: (
        <Link href="/lists" className={LINK}>
          Ir a Mis listas
        </Link>
      ),
    },
    {
      done: lists.some((l) => l.member_count > 1),
      title: "Comparte una lista e invita a alguien",
      action: <span className="text-muted">Crea una lista compartida y pulsa «Invitar»</span>,
    },
    {
      done: readFlag(PALETTE_USED_KEY),
      title: "Prueba a crear escribiendo: pulsa Ctrl+K y escribe «Comprar pan mañana»",
      action: (
        <button type="button" onClick={openCommandPalette} className={`${LINK} cursor-pointer`}>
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
    <section aria-labelledby="welcome-title" className="rounded-panel border border-accent-border bg-accent-tint p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="welcome-title" className="text-base font-bold">
            {doneCount === steps.length ? "¡Ya lo dominas!" : "Primeros pasos en TaskIn"}
          </h2>
          <p className="mt-1 text-sm text-muted">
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
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"
      >
        <div className="h-full rounded-full bg-accent-strong transition-[width]" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
      </div>
      <ol className="mt-4 flex flex-col gap-2.5">
        {steps.map((step) => (
          <li key={step.title} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span
              aria-hidden="true"
              className={
                "grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 text-[10px] font-bold " +
                (step.done ? "border-success bg-success text-canvas" : "border-line")
              }
            >
              {step.done ? "✓" : ""}
            </span>
            <span className={step.done ? "text-muted line-through" : "font-semibold"}>
              {step.title}
              <span className="sr-only">{step.done ? " (hecho)" : " (pendiente)"}</span>
            </span>
            {!step.done && step.action && <span className="text-sm">{step.action}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
