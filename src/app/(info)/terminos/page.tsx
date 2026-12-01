import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "../info-page";

export const metadata: Metadata = { title: "Términos de uso · TaskIn" };

const LINK = "text-accent-text underline underline-offset-2 hover:decoration-2";

/**
 * Términos de uso (2026-12-01). Texto orientativo de un proyecto académico: no lo ha revisado
 * ningún profesional del derecho y no pretende serlo. Cada dato que da está comprobado en el
 * código (qué se guarda, la cookie de 7 días, qué borra «Eliminar la cuenta»). Sin contacto ni
 * soporte: no hay un equipo detrás todavía (decisión del desarrollador).
 */
export default function TermsPage() {
  return (
    <InfoPage
      title="Términos de uso"
      updated="1 de diciembre de 2026"
      intro={
        <>
          <strong>Texto orientativo.</strong> TaskIn es un proyecto académico. Estos términos explican de forma sencilla
          cómo funciona el servicio y qué datos guarda, pero no los ha revisado ningún profesional del derecho y no
          sustituyen a un aviso legal completo.
        </>
      }
    >
      <section>
        <h2>Qué es TaskIn</h2>
        <p>
          TaskIn es una aplicación web para organizar tareas personales y de grupo, desarrollada como proyecto de
          aprendizaje, sin ánimo de lucro y sin publicidad. Usarla es gratuito.
        </p>
      </section>

      <section>
        <h2>Tu cuenta</h2>
        <ul>
          <li>Para usar TaskIn necesitas una cuenta con un nombre de usuario, un correo y una contraseña.</li>
          <li>Eres responsable de lo que se haga con tu cuenta: usa una contraseña que no uses en otros sitios.</li>
          <li>La sesión dura 7 días como máximo. Puedes cerrarla cuando quieras, y cambiar la contraseña cierra las demás.</li>
        </ul>
      </section>

      <section>
        <h2>Uso aceptable</h2>
        <p>Al usar TaskIn te comprometes a no:</p>
        <ul>
          <li>usarla para actividades ilegales o para molestar a otras personas;</li>
          <li>intentar acceder a cuentas, listas o tareas que no son tuyas;</li>
          <li>sobrecargar el servicio de forma intencionada o automatizar su uso abusivo;</li>
          <li>guardar datos sensibles de otras personas sin su permiso.</li>
        </ul>
      </section>

      <section>
        <h2>Tus contenidos</h2>
        <p>
          Lo que escribes en TaskIn (listas, tareas, descripciones) sigue siendo tuyo. Tus listas personales solo las ves
          tú. En una lista compartida, todos sus participantes ven y pueden editar sus tareas, y su propietario decide
          quién participa.
        </p>
      </section>

      <section>
        <h2>Qué datos guardamos</h2>
        <ul>
          <li>De tu cuenta: nombre de usuario, correo y contraseña. La contraseña nunca se guarda tal cual, solo cifrada (Argon2id).</li>
          <li>Lo que creas: listas, tareas, invitaciones, avisos y el historial de cambios de cada lista.</li>
          <li>Tus ajustes, como los avisos o con cuánta antelación ver las tareas próximas.</li>
        </ul>
        <p>
          TaskIn usa una sola cookie, necesaria para mantener tu sesión. No usa cookies de publicidad ni de
          seguimiento. El modo claro u oscuro que eliges se recuerda en tu propio navegador.
        </p>
        <p>
          La aplicación y la base de datos funcionan en servidores de Vercel y Neon situados en Frankfurt (Alemania).
          Los correos de TaskIn (confirmar tu dirección, recuperar la contraseña y, si los tienes activados en
          Ajustes, los avisos de tareas asignadas o vencidas) se envían desde una cuenta de Gmail del proyecto, a
          través de los servidores de Google. Solo se usa tu correo para enviártelos.
        </p>
      </section>

      <section>
        <h2>Eliminar tu cuenta</h2>
        <p>
          Puedes eliminar tu cuenta cuando quieras desde Ajustes → Eliminar la cuenta. Se borran tu cuenta, tus sesiones,
          tus listas personales con sus tareas, lo que tengas en la papelera, tus invitaciones, avisos y asignaciones.
          Las tareas que creaste en listas de otras personas se quedan en ellas, sin tu nombre. Si eres propietario de
          listas compartidas, antes tendrás que transferirlas o eliminarlas.
        </p>
      </section>

      <section>
        <h2>Disponibilidad y responsabilidad</h2>
        <p>
          Al ser un proyecto académico, TaskIn se ofrece tal cual, sin garantías: puede tener errores, interrumpirse,
          cambiar o dejar de estar disponible. No la uses como único lugar para información importante. Puedes llevar
          tus tareas con fecha a tu calendario con «Exportar a calendario».
        </p>
      </section>

      <section>
        <h2>Cambios en estos términos</h2>
        <p>
          Si estos términos cambian, se actualizará la fecha de arriba. De momento no hay un canal de contacto ni de
          soporte: está previsto en próximas versiones. Consulta también la página de{" "}
          <Link href="/accesibilidad" className={LINK}>
            accesibilidad
          </Link>
          .
        </p>
      </section>
    </InfoPage>
  );
}
