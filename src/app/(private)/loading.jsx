import shared from "@/styles/shared.module.css";

/** Mientras se prepara una pantalla con sesión (dentro del marco con barra lateral). */
export default function PrivateLoading() {
  return (
    <p role="status" className={shared.muted}>
      Cargando…
    </p>
  );
}
