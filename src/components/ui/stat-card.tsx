import { cn } from "@/lib/cn";

type StatCardProps = {
  label: string;
  value: string | number;
  hint: string;
  /** «danger»: la cifra se pinta en rojo si es mayor que cero (p. ej. vencidas). */
  tone?: "danger";
};

/** Tarjeta con una cifra destacada: totales del Inicio, del detalle de lista y de Estadísticas. */
export function StatCard({ label, value, hint, tone }: StatCardProps) {
  const alert = tone === "danger" && Number(value) > 0;
  return (
    <div className="rounded-xl border border-line bg-panel p-4 sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className={cn("mt-2 text-2xl sm:text-3xl font-bold", alert && "text-danger-text")}>{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}
