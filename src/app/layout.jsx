/** @import { Metadata, Viewport } from "next" */
import { Inter } from "next/font/google";
import { INSTALL_SCRIPT } from "@/lib/install";
import { THEME_SCRIPT } from "@/lib/theme";
import "./reset.css";
import "./globals.css";
import styles from "./layout.module.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

/** @type {Metadata} */
export const metadata = {
  title: "TaskIn",
  description: "Gestiona tus tareas y listas personales y compartidas.",
  // Instalada en iOS (mejora 13): nombre bajo el icono y barra de estado oscura.
  appleWebApp: { title: "TaskIn", statusBarStyle: "black-translucent" },
};

/**
 * Color de la barra del navegador y de la ventana instalada, según el tema del sistema.
 *
 * @type {Viewport}
 */
export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f0eb" },
    { media: "(prefers-color-scheme: dark)", color: "#141110" },
  ],
};

/** @param {LayoutProps<"/">} props */
export default function RootLayout({ children }) {
  return (
    // data-theme lo corrige el script antes de pintar (modo claro u oscuro, mejora 12);
    // suppressHydrationWarning acepta ese cambio al hidratar, como indica la guía de Next.js.
    <html lang="es" data-theme="dark" suppressHydrationWarning className={`${inter.variable} ${styles.html}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Paso 4: guarda el aviso de instalación del navegador, que llega antes que React. */}
        <script dangerouslySetInnerHTML={{ __html: INSTALL_SCRIPT }} />
      </head>
      <body className={styles.body}>
        {/* Lo primero con Tab: salta el menú (WCAG 2.4.1). */}
        <a href="#contenido" className={`${styles.skipLink} sr-only`}>
          Saltar al contenido
        </a>
        {children}</body>
    </html>
  );
}
