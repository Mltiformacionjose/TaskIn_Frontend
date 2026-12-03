import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { INSTALL_SCRIPT } from "@/lib/install";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TaskIn",
  description: "Gestiona tus tareas y listas personales y compartidas.",
  // Instalada en iOS (mejora 13): nombre bajo el icono y barra de estado oscura.
  appleWebApp: { title: "TaskIn", statusBarStyle: "black-translucent" },
};

/** Color de la barra del navegador y de la ventana instalada, según el tema del sistema. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f0eb" },
    { media: "(prefers-color-scheme: dark)", color: "#141110" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme lo corrige el script antes de pintar (modo claro u oscuro, mejora 12);
    // suppressHydrationWarning acepta ese cambio al hidratar, como indica la guía de Next.js.
    <html lang="es" data-theme="dark" suppressHydrationWarning className={`${inter.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Paso 4: guarda el aviso de instalación del navegador, que llega antes que React. */}
        <script dangerouslySetInnerHTML={{ __html: INSTALL_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Lo primero con Tab: salta el menú (WCAG 2.4.1). */}
        <a
          href="#contenido"
          className="sr-only rounded-lg bg-accent-strong px-4 py-3 text-sm font-bold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-3"
        >
          Saltar al contenido
        </a>
        {children}</body>
    </html>
  );
}
