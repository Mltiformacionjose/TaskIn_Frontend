"use client"; // Los límites de error son componentes de cliente.

import { THEME_SCRIPT } from "@/lib/theme";
import "./reset.css";
import "./globals.css";
import styles from "./global-error.module.css";

/**
 * Último recurso: un fallo en el propio marco raíz. Sustituye al layout raíz,
 * así que define su propio <html> y <body> e importa los estilos.
 *
 * @param {{ error: unknown; retry: () => void }} props
 */
export default function GlobalError({ retry }) {
  return (
    <html lang="es" data-theme="dark" suppressHydrationWarning className={styles.html}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className={styles.body}>
        <title>Algo ha fallado · TaskIn</title>
        <div className={styles.card}>
          <p className={styles.brand}>TASKIN</p>
          <h1 className={styles.title}>Algo ha fallado</h1>
          <p className={styles.message}>
            TaskIn no ha podido cargarse. Inténtalo de nuevo; tus datos no se han perdido.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className={styles.button}
          >
            Reintentar
          </button>
        </div>
      </body>
    </html>
  );
}
