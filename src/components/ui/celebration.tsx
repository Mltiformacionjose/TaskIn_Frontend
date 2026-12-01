"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { CELEBRATE_EVENT } from "@/lib/celebrate";

const MESSAGES = ["¡Hecho!", "¡Una menos!", "¡Buen trabajo!", "¡Completada!"];
const SPARKS = [0, 45, 90, 135, 180, 225, 270, 315];
const VISIBLE_MS = 1400;

/**
 * Al marcar una tarea como hecha, una marca de verificación aparece un momento con unas chispas
 * (2026-12-01). Con «reducir movimiento» en el sistema, solo aparece y desaparece, sin animación.
 * El texto se anuncia a los lectores de pantalla (región `status`).
 */
export function Celebration() {
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    let count = 0;
    const onCelebrate = () => {
      count += 1;
      setShown(count);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setShown(null), VISIBLE_MS);
    };
    window.addEventListener(CELEBRATE_EVENT, onCelebrate);
    return () => {
      window.removeEventListener(CELEBRATE_EVENT, onCelebrate);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center">
      {shown !== null && (
        <div key={shown} className="taskin-pop relative flex items-center gap-2.5 rounded-full border border-line bg-panel px-4 py-2.5 shadow-[0_12px_40px_var(--shadow)]">
          <span aria-hidden="true" className="relative grid h-7 w-7 place-items-center rounded-full bg-success text-sm font-bold text-canvas">
            ✓
            {SPARKS.map((angle) => (
              <span
                key={angle}
                className="taskin-spark absolute h-1.5 w-1.5 rounded-full bg-accent"
                style={{ "--spark-angle": `${angle}deg` } as CSSProperties}
              />
            ))}
          </span>
          <span className="text-sm font-semibold">{MESSAGES[(shown - 1) % MESSAGES.length]}</span>
        </div>
      )}
    </div>
  );
}
