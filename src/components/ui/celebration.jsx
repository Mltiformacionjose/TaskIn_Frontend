"use client";

import { useEffect, useState } from "react";
/** @import { CSSProperties } from "react" */
import { CELEBRATE_EVENT } from "@/lib/celebrate";
import styles from "./celebration.module.css";

const MESSAGES = ["¡Hecho!", "¡Una menos!", "¡Buen trabajo!", "¡Completada!"];
const SPARKS = [0, 45, 90, 135, 180, 225, 270, 315];
const VISIBLE_MS = 1400;

/**
 * Al marcar una tarea como hecha, una marca de verificación aparece un momento con unas chispas
 * (2026-12-01). Con «reducir movimiento» en el sistema, solo aparece y desaparece, sin animación.
 * El texto se anuncia a los lectores de pantalla (región `status`).
 */
export function Celebration() {
  const [shown, setShown] = useState(/** @type {number | null} */ (null));

  useEffect(() => {
    /** @type {number | undefined} */
    let timer;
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
    <div role="status" className={styles.overlay}>
      {shown !== null && (
        <div key={shown} className={styles.bubble}>
          <span aria-hidden="true" className={styles.check}>
            ✓
            {SPARKS.map((angle) => (
              <span
                key={angle}
                className={styles.spark}
                style={/** @type {CSSProperties} */ ({ "--spark-angle": `${angle}deg` })}
              />
            ))}
          </span>
          <span className={styles.message}>{MESSAGES[(shown - 1) % MESSAGES.length]}</span>
        </div>
      )}
    </div>
  );
}
