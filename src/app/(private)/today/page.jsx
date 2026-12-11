/** @import { Metadata } from "next" */
import { TodayScreen } from "@/features/today/today-screen";

/** @type {Metadata} */
export const metadata = { title: "Hoy · TaskIn" };

// Igual que el resto de pantallas con sesión: la sesión se comprueba en el navegador, así que
// Next.js no puede validar su navegación instantánea (ver lists/page.jsx).
export const instant = false;

/** Vista «Hoy» (2026-12-01): lo que toca hoy y lo vencido, para empezar el día. */
export default function TodayPage() {
  return <TodayScreen />;
}
