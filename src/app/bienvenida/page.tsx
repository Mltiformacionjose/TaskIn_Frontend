import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "TaskIn · Tus tareas y las de tu equipo, en un solo sitio",
  description:
    "Crea listas, reparte tareas con responsables y fechas, y mira de un vistazo qué está pendiente y qué se retrasa.",
};

/**
 * Portada para quien entra sin sesión (2026-12-01). `src/proxy.ts` la muestra en `/` cuando no hay
 * cookie de sesión; con sesión, `/` sigue siendo el Inicio. Solo describe funciones que existen.
 * Las capturas son de la aplicación real con los datos de demostración (`npm run demo:seed`), en
 * modo oscuro y claro: se ve la del tema activo (clases `only-dark` / `only-light`, globals.css).
 */

const FEATURES = [
  {
    glyph: "▤",
    title: "Listas personales y compartidas",
    text: "Separa lo tuyo de lo del grupo. Invita a otras personas a una lista y trabajad sobre las mismas tareas.",
  },
  {
    glyph: "✉",
    title: "Responsables y avisos",
    text: "Asigna cada tarea a una o varias personas. Te avisamos cuando te asignan algo o te invitan a una lista.",
  },
  {
    glyph: "◷",
    title: "Fechas que no se escapan",
    text: "Inicio muestra lo que vence pronto y lo que ya se ha retrasado. Lleva tus tareas al calendario del móvil.",
  },
  {
    glyph: "☷",
    title: "Tres formas de ver el trabajo",
    text: "Lista, calendario o tablero kanban: elige la vista que mejor te funcione en cada momento.",
  },
  {
    glyph: "▥",
    title: "El progreso, a la vista",
    text: "Estadísticas de cumplimiento, evolución semana a semana y quién está haciendo más en tus listas.",
  },
  {
    glyph: "↺",
    title: "Sin miedo a equivocarte",
    text: "Deshaz al momento lo que elimines, o recupéralo de la papelera durante 30 días.",
  },
];

const EXTRAS = [
  "Funciona en el ordenador, la tableta y el móvil",
  "Se instala como una aplicación",
  "Modo claro y oscuro",
  "Accesible (WCAG 2.2 AA)",
  "Atajos de teclado",
];

const STEPS = [
  { title: "Crea tu cuenta", text: "Solo necesitas un nombre de usuario, tu correo y una contraseña." },
  { title: "Organiza tus tareas", text: "Empieza en «Mis tareas» o crea listas para cada proyecto." },
  { title: "Suma a tu equipo", text: "Invita a quien quieras a una lista compartida y repartid el trabajo." },
];

/** Captura de la aplicación en el tema activo, dentro de un marco de ventana. */
function Shot({ name, alt, preload = false }: { name: string; alt: string; preload?: boolean }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-panel shadow-[0_24px_60px_-20px_var(--shadow)]">
      <div aria-hidden="true" className="flex gap-1.5 border-b border-line px-3 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-line" />
        <span className="h-2.5 w-2.5 rounded-full bg-line" />
        <span className="h-2.5 w-2.5 rounded-full bg-line" />
      </div>
      <Image
        src={`/landing/${name}-oscuro.png`}
        alt={alt}
        width={1440}
        height={900}
        sizes="(min-width: 1024px) 960px, 100vw"
        preload={preload}
        className="only-dark h-auto w-full"
      />
      <Image
        src={`/landing/${name}-claro.png`}
        alt={alt}
        width={1440}
        height={900}
        sizes="(min-width: 1024px) 960px, 100vw"
        preload={preload}
        className="only-light h-auto w-full"
      />
    </div>
  );
}

export default function WelcomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <p className="text-lg font-extrabold tracking-[0.04em]">TASKIN</p>
          <nav aria-label="Cuenta" className="flex items-center gap-2">
            <Link href="/login" className={buttonClasses("ghost")}>
              Iniciar sesión
            </Link>
            <Link href="/register" className={buttonClasses("primary")}>
              Crear una cuenta
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section
          aria-labelledby="hero-title"
          className="bg-[radial-gradient(circle_at_50%_0%,var(--glow)_0,var(--canvas)_60%)]"
        >
          <div className="mx-auto w-full max-w-6xl px-4 pt-14 pb-16 text-center sm:px-6 sm:pt-20">
            <p className="text-xs font-extrabold tracking-[0.09em] text-accent-text uppercase">
              Organización personal y en equipo
            </p>
            <h1 id="hero-title" className="mx-auto mt-4 max-w-3xl text-4xl leading-tight font-bold tracking-[-0.03em] sm:text-5xl">
              Tus tareas y las de tu equipo, en un solo sitio
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              Crea listas, reparte tareas con responsables y fechas, y mira de un vistazo qué está pendiente y qué se
              retrasa. Sin instalar nada: funciona en el navegador.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/register" className={buttonClasses("primary", "px-6 py-3.5 text-sm")}>
                Crear una cuenta
              </Link>
              <Link href="/login" className={buttonClasses("secondary", "px-6 py-3.5 text-sm")}>
                Ya tengo cuenta
              </Link>
            </div>
            <div className="mx-auto mt-12 max-w-5xl text-left sm:mt-16">
              <Shot
                name="inicio"
                preload
                alt="Pantalla de Inicio de TaskIn: totales de tareas, la lista «Mis tareas» y los paneles de próximas y vencidas"
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="features-title" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="features-title" className="text-center text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
            Qué puedes hacer con TaskIn
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-xl border border-line bg-panel p-6">
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 place-items-center rounded-[9px] bg-accent-tint text-accent-text"
                >
                  {f.glyph}
                </span>
                <h3 className="mt-4 text-base font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="showcase-title" className="border-y border-line bg-panel-2">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
            <h2 id="showcase-title" className="text-center text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
              Hecha para trabajar en grupo
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-relaxed text-muted sm:text-base">
              Cada lista compartida tiene sus responsables, su historial de cambios y sus propias estadísticas.
            </p>
            <div className="mt-10 grid gap-8 lg:grid-cols-2">
              <figure>
                <Shot
                  name="kanban"
                  alt="Lista compartida en vista kanban, con las tareas repartidas en Por hacer, En progreso y Hecha"
                />
                <figcaption className="mt-3 text-center text-sm text-muted">
                  Tablero kanban de una lista compartida
                </figcaption>
              </figure>
              <figure>
                <Shot
                  name="estadisticas"
                  alt="Pantalla de estadísticas con el cumplimiento del periodo y la evolución semanal"
                />
                <figcaption className="mt-3 text-center text-sm text-muted">Estadísticas de cumplimiento</figcaption>
              </figure>
            </div>
            <ul aria-label="También incluye" className="mt-10 flex flex-wrap justify-center gap-2.5">
              {EXTRAS.map((e) => (
                <li key={e} className="rounded-full border border-line bg-panel px-3.5 py-1.5 text-sm">
                  {e}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="steps-title" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="steps-title" className="text-center text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
            Empieza en tres pasos
          </h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-xl border border-line bg-panel p-6">
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 place-items-center rounded-full bg-accent-strong text-sm font-bold text-on-accent"
                >
                  {i + 1}
                </span>
                <h3 className="mt-4 text-base font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 rounded-2xl border border-accent-border bg-accent-tint px-6 py-10 text-center">
            <h2 className="text-2xl font-bold tracking-[-0.02em]">Empieza a organizarte hoy</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Crear una cuenta lleva un minuto. Tus listas personales son solo tuyas hasta que decidas compartirlas.
            </p>
            <Link href="/register" className={buttonClasses("primary", "mt-6 px-6 py-3.5 text-sm")}>
              Crear una cuenta
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted sm:px-6">
          <p>© 2026 TaskIn</p>
          <p>
            <Link href="/login" className="text-accent-text underline underline-offset-2 hover:decoration-2">
              Iniciar sesión
            </Link>
            {" · "}
            <Link href="/register" className="text-accent-text underline underline-offset-2 hover:decoration-2">
              Crear una cuenta
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
