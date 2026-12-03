import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "../info-page";

export const metadata: Metadata = { title: "Accesibilidad · TaskIn" };

const LINK = "text-accent-text underline underline-offset-2 hover:decoration-2";

/**
 * Accesibilidad (2026-12-01). Cuenta lo que se ha comprobado de verdad (e2e/accessibility.spec.ts)
 * y lo que no. No es una declaración oficial de conformidad: solo dice el objetivo y el estado.
 */
export default function AccessibilityPage() {
  return (
    <InfoPage
      title="Accesibilidad"
      updated="3 de diciembre de 2026"
      intro={
        <>
          <strong>Objetivo: WCAG 2.2, nivel AA.</strong> Esta página explica qué se ha comprobado y qué falta. No es una
          declaración oficial de conformidad ni la ha revisado una entidad externa.
        </>
      }
    >
      <section>
        <h2>Cómo se ha comprobado</h2>
        <p>
          Cada versión de TaskIn pasa una prueba automática con axe-core, que revisa las reglas de WCAG 2.0, 2.1 y 2.2 de
          nivel A y AA. Recorre todas las pantallas y diálogos, también esta página y la portada, en modo claro y
          oscuro y con pantallas de 360, 768 y 1366 píxeles de ancho. También comprueba que nada se sale de la pantalla.
          Desde el 27 de noviembre de 2026 no encuentra ningún incumplimiento.
        </p>
      </section>

      <section>
        <h2>Qué puedes esperar</h2>
        <ul>
          <li>Todo se puede usar con el teclado, con el foco siempre visible. Pulsa <kbd className="rounded border border-line px-1 font-semibold">?</kbd> para ver los atajos.</li>
          <li>Con lector de pantalla: «Saltar al contenido» al principio de cada página, el nombre de la lista o la tarea en el título, y avisos hablados al filtrar o cambiar el estado de una tarea. El foco no se pierde al completarla.</li>
          <li>Si un formulario tiene errores, el foco va al primer campo que hay que corregir.</li>
          <li>Los atajos de una sola tecla se pueden desactivar en Ajustes → Accesibilidad.</li>
          <li>Texto y controles con contraste suficiente (nivel AA) en modo claro y oscuro. El modo sigue al de tu dispositivo o lo eliges en Ajustes.</li>
          <li>Los enlaces dentro de un texto van subrayados: no se distinguen solo por el color.</li>
          <li>Los gráficos de estadísticas tienen también sus datos en tablas para lectores de pantalla.</li>
          <li>En el tablero kanban, cada tarea se puede mover con su selector de estado, sin arrastrar.</li>
          <li>Las pantallas se adaptan al móvil, la tableta y el escritorio, y admiten ampliar el texto.</li>
        </ul>
      </section>

      <section>
        <h2>Limitaciones conocidas</h2>
        <ul>
          <li>Las pruebas automáticas detectan muchos problemas, pero no todos. No se ha hecho una revisión manual con lectores de pantalla ni con personas con discapacidad.</li>
          <li>En el móvil, la tabla de tareas se desplaza en horizontal para ver todas sus columnas.</li>
        </ul>
      </section>

      <section>
        <h2>Si encuentras un problema</h2>
        <p>
          De momento TaskIn no tiene un canal de contacto ni de soporte: está previsto en próximas versiones. Consulta
          también los{" "}
          <Link href="/terminos" className={LINK}>
            términos de uso
          </Link>
          .
        </p>
      </section>
    </InfoPage>
  );
}
