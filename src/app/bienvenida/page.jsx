/** @import { Metadata } from "next" */
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { buttonClasses } from "@/components/ui/button";
import styles from "./page.module.css";

/** @type {Metadata} */
export const metadata = {
  title: "TaskIn · Tus tareas y las de tu equipo, en un solo sitio",
  description:
    "Crea listas, reparte tareas con responsables y fechas, y mira de un vistazo qué está pendiente y qué se retrasa.",
};

/**
 * Portada para quien entra sin sesión (2026-12-01). `src/proxy.js` la muestra en `/` cuando no hay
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

/**
 * Captura de la aplicación en el tema activo, dentro de un marco de ventana.
 *
 * @param {{ name: string; alt: string; preload?: boolean }} props
 */
function Shot({ name, alt, preload = false }) {
  return (
    <div className={styles.shot}>
      <div aria-hidden="true" className={styles.shotBar}>
        <span className={styles.shotDot} />
        <span className={styles.shotDot} />
        <span className={styles.shotDot} />
      </div>
      <Image
        src={`/landing/${name}-oscuro.png`}
        alt={alt}
        width={1440}
        height={900}
        sizes="(min-width: 1024px) 960px, 100vw"
        preload={preload}
        className={`${styles.shotImage} only-dark`}
      />
      <Image
        src={`/landing/${name}-claro.png`}
        alt={alt}
        width={1440}
        height={900}
        sizes="(min-width: 1024px) 960px, 100vw"
        preload={preload}
        className={`${styles.shotImage} only-light`}
      />
    </div>
  );
}

export default function WelcomePage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <p className={styles.brand}>TASKIN</p>
          <nav aria-label="Cuenta" className={styles.nav}>
            <Link href="/login" className={buttonClasses("ghost")}>
              Iniciar sesión
            </Link>
            {/* En móviles estrechos no cabe junto a «Iniciar sesión»; el mismo botón está en la portada, justo debajo. */}
            <span className={styles.wideOnly}>
              <Link href="/register" className={buttonClasses("primary")}>
                Crear una cuenta
              </Link>
            </span>
          </nav>
        </div>
      </header>

      <main id="contenido" tabIndex={-1} className={styles.main}>
        <section
          aria-labelledby="hero-title"
          className={styles.hero}
        >
          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>
              Organización personal y en equipo
            </p>
            <h1 id="hero-title" className={styles.title}>
              Tus tareas y las de tu equipo, en un solo sitio
            </h1>
            <p className={styles.lead}>
              Crea listas, reparte tareas con responsables y fechas, y mira de un vistazo qué está pendiente y qué se
              retrasa. Sin instalar nada: funciona en el navegador.
            </p>
            <div className={styles.actions}>
              <Link href="/register" className={buttonClasses("primary", styles.bigButton)}>
                Crear una cuenta
              </Link>
              <Link href="/login" className={buttonClasses("secondary", styles.bigButton)}>
                Ya tengo cuenta
              </Link>
            </div>
            <div className={styles.heroShot}>
              <Shot
                name="inicio"
                preload
                alt="Pantalla de Inicio de TaskIn: totales de tareas, la lista «Mis tareas» y los paneles de próximas y vencidas"
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="features-title" className={styles.section}>
          <h2 id="features-title" className={styles.sectionTitle}>
            Qué puedes hacer con TaskIn
          </h2>
          <ul className={styles.features}>
            {FEATURES.map((f) => (
              <li key={f.title} className={styles.card}>
                <span
                  aria-hidden="true"
                  className={styles.featureIcon}
                >
                  {f.glyph}
                </span>
                <h3 className={styles.cardTitle}>{f.title}</h3>
                <p className={styles.cardText}>{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="showcase-title" className={styles.band}>
          <div className={styles.section}>
            <h2 id="showcase-title" className={styles.sectionTitle}>
              Hecha para trabajar en grupo
            </h2>
            <p className={styles.sectionLead}>
              Cada lista compartida tiene sus responsables, su historial de cambios y sus propias estadísticas.
            </p>
            <div className={styles.shots}>
              <figure>
                <Shot
                  name="kanban"
                  alt="Lista compartida en vista kanban, con las tareas repartidas en Por hacer, En progreso y Hecha"
                />
                <figcaption className={styles.caption}>
                  Tablero kanban de una lista compartida
                </figcaption>
              </figure>
              <figure>
                <Shot
                  name="estadisticas"
                  alt="Pantalla de estadísticas con el cumplimiento del periodo y la evolución semanal"
                />
                <figcaption className={styles.caption}>Estadísticas de cumplimiento</figcaption>
              </figure>
            </div>
            <ul aria-label="También incluye" className={styles.chips}>
              {EXTRAS.map((e) => (
                <li key={e} className={styles.chip}>
                  {e}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="steps-title" className={styles.section}>
          <h2 id="steps-title" className={styles.sectionTitle}>
            Empieza en tres pasos
          </h2>
          <ol className={styles.steps}>
            {STEPS.map((s, i) => (
              <li key={s.title} className={styles.card}>
                <span
                  aria-hidden="true"
                  className={styles.stepNumber}
                >
                  {i + 1}
                </span>
                <h3 className={styles.cardTitle}>{s.title}</h3>
                <p className={styles.cardText}>{s.text}</p>
              </li>
            ))}
          </ol>
          <div className={styles.cta}>
            <h2 className={styles.ctaTitle}>Empieza a organizarte hoy</h2>
            <p className={styles.ctaText}>
              Crear una cuenta lleva un minuto. Tus listas personales son solo tuyas hasta que decidas compartirlas.
            </p>
            <Link href="/register" className={buttonClasses("primary", styles.ctaButton)}>
              Crear una cuenta
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
