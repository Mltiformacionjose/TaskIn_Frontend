<p align="center">
  <img src="public/icons/icon-192.png" alt="" width="88" height="88">
</p>

<h1 align="center">TaskIn</h1>

<p align="center">
  <strong>Tus tareas y las de tu equipo, en un solo sitio.</strong><br>
  Organiza tu día, comparte listas y no se te pasa nada.
</p>

<p align="center">
  <a href="https://task-in-frontend.vercel.app"><strong>Abrir TaskIn →</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/Mltiformacionjose/TaskIn_Backend">Backend</a>
  &nbsp;·&nbsp;
  <a href="#para-desarrolladores">Para desarrolladores</a>
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-JSDoc%20%2B%20checkJs-f7df1e?logo=javascript&logoColor=black">
  <img alt="CSS Modules" src="https://img.shields.io/badge/CSS-Modules-663399?logo=css&logoColor=white">
  <img alt="WCAG 2.2 AA" src="https://img.shields.io/badge/accesibilidad-WCAG_2.2_AA-2e7d32">
  <img alt="Desplegado en Vercel" src="https://img.shields.io/badge/Vercel-Frankfurt-000?logo=vercel">
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/landing/inicio-oscuro.png">
  <img alt="El Inicio de TaskIn: tareas de hoy, próximas y el resumen de la semana" src="public/landing/inicio-claro.png">
</picture>

## Qué es TaskIn

TaskIn es una aplicación web para organizar tareas personales y de grupo. Apuntas lo que tienes que hacer, lo repartes en listas y, cuando algo es de varias personas, compartes la lista y cada cual ve lo suyo. Es gratuita, no tiene publicidad y funciona en el móvil, la tableta y el ordenador. También se puede instalar como aplicación.

Es un proyecto académico, construido con el mismo cuidado que un producto real: probado de principio a fin, accesible y desplegado en servidores europeos.

## Lo que puedes hacer

| | |
|---|---|
| ⚡ **Crear escribiendo** | Pulsa <kbd>Ctrl</kbd> <kbd>K</kbd> y escribe «Comprar pan mañana #Casa»: TaskIn entiende la fecha y la lista. La misma paleta busca tareas y te lleva a cualquier pantalla. |
| ☀️ **Tu día, de un vistazo** | La vista **Hoy** reúne lo vencido, lo de hoy y lo que está en curso, con tu progreso del día. Se completa con un clic. |
| 👥 **Listas compartidas** | Invita por usuario o correo, asigna responsables y mira quién cambió qué en el historial. El propietario decide quién participa. |
| 🗂️ **Tres formas de verlo** | Lista, calendario o tablero Kanban, con filtros por estado y responsable. |
| 🔔 **Avisos a tiempo** | Avisos dentro de la app y por correo cuando te asignan una tarea o algo vence. Tú decides con cuánta antelación. |
| 📊 **Estadísticas** | Cuánto completas, qué se retrasa y cómo evoluciona tu semana. |
| 🗓️ **Lleva tus fechas contigo** | Exporta las tareas con fecha a tu calendario (`.ics`). |
| ♻️ **Sin miedo a equivocarte** | «Deshacer» al borrar y una papelera que guarda lo eliminado 30 días. |
| 🌗 **A tu gusto** | Modo claro u oscuro, atajos de teclado (pulsa <kbd>?</kbd>) e instalación en el escritorio. |

<table>
  <tr>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="public/landing/kanban-oscuro.png">
        <img alt="Tablero Kanban de una lista compartida" src="public/landing/kanban-claro.png">
      </picture>
      <p align="center"><sub>Tablero Kanban de una lista compartida</sub></p>
    </td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="public/landing/estadisticas-oscuro.png">
        <img alt="Estadísticas con gráficos de la semana" src="public/landing/estadisticas-claro.png">
      </picture>
      <p align="center"><sub>Estadísticas y evolución</sub></p>
    </td>
  </tr>
</table>

## Pensada para todas las personas

- **Accesible:** cada pantalla y cada diálogo cumplen WCAG 2.2 AA en modo claro y oscuro, en móvil, tableta y escritorio. Una auditoría automática (axe-core) lo comprueba en cada cambio. Se puede usar entera con teclado y lector de pantalla.
- **Segura:** sesión con cookie `HttpOnly`, contraseñas cifradas con Argon2id, protección CSRF y cabeceras de seguridad (CSP). Más detalles en el [backend](https://github.com/Mltiformacionjose/TaskIn_Backend).
- **Tus datos, en Europa:** la aplicación y la base de datos funcionan en Frankfurt (Vercel y Neon). Una sola cookie, la de la sesión: sin publicidad ni seguimiento.
- **Clara con lo que es:** [términos de uso](https://task-in-frontend.vercel.app/terminos) y [accesibilidad](https://task-in-frontend.vercel.app/accesibilidad) en lenguaje sencillo.

> **Si no te llega un correo de TaskIn** (confirmar la dirección o recuperar la contraseña), mira en la carpeta de spam. Salen de una cuenta de Gmail del proyecto, aún reciente.

---

## Para desarrolladores

Este repositorio es el **frontend**: muestra la interfaz, recoge lo que hace la persona y habla con la API del [backend](https://github.com/Mltiformacionjose/TaskIn_Backend). No accede a la base de datos ni decide permisos: eso lo hace siempre el backend.

### Tecnologías

Next.js 16.4.6 (App Router), React 19.3.0, JavaScript con tipos en JSDoc (comprobados con `checkJs` estricto en `jsconfig.json`), CSS Modules (un `nombre.module.css` junto a cada componente; colores y alturas de línea en `src/app/globals.css`), ESLint 9 y Playwright.

> **Importante:** esta versión de Next.js tiene cambios incompatibles con las anteriores. Antes de escribir código, consulta la documentación incluida en `node_modules/next/dist/docs/` (ver `AGENTS.md`).

### Puesta en marcha

Necesitas Node.js con npm (el proyecto se usa con Node 24) y el [backend](https://github.com/Mltiformacionjose/TaskIn_Backend) en marcha en `http://localhost:8000`.

```powershell
npm ci
Copy-Item .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
npm run dev
```

Abre `http://localhost:3000` y crea una cuenta en `/register`. Usa siempre `localhost`, no `127.0.0.1`: CORS y la cookie de sesión dependen del origen.

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL base de la API (`http://localhost:8000/api/v1` en local, `/api/v1` en Vercel). Es **pública**: no pongas secretos. |
| `API_PROXY_TARGET` | Solo en Vercel: dominio del backend al que Next.js reenvía `/api/v1/*` (sin barra final). |

### Comandos

```powershell
npm run lint        # ESLint
npm run typecheck   # tipos JSDoc (tsc con jsconfig.json, sin generar código)
npm run build       # compilación de producción
npm run start       # sirve la compilación
npm run test:e2e    # pruebas de extremo a extremo con Playwright
npm run smoke:api   # escenarios contra la API real (requiere backend)
npm run demo:seed   # datos de demostración: ana, bruno y carla (solo bases de desarrollo)
```

**Calidad (2026-12-01):** pasan lint, tipos, build y las 90 pruebas de extremo a extremo, con la auditoría de accesibilidad incluida. GitHub Actions las repite en cada cambio contra el backend real y un PostgreSQL 18 temporal.

<details>
<summary><strong>Pruebas de extremo a extremo</strong></summary>

`npm run test:e2e` levanta **su propio** backend (puerto 8100, desde `../TaskIn_Backend` o `BACKEND_DIR`) y el frontend compilado (puerto 3100), así que no choca con los servidores de desarrollo.

Usa una base propia, **`taskin_e2e`**: el `TEST_DATABASE_URL` del `.env` del backend con ese nombre de base, o `E2E_DATABASE_URL`. **Nunca `DATABASE_URL`**, que puede apuntar a Neon. Le aplica las migraciones antes de arrancar y hay que crearla una vez (ver TESTING_FRONTEND). Cada prueba crea usuarios con nombre único.

La primera vez, instala el navegador: `npx playwright install chromium`. Para probar el modo de Vercel (API detrás del proxy): `$env:E2E_PROXY="1"; npx playwright test`.
</details>

<details>
<summary><strong>Estructura y rutas</strong></summary>

```
src/app/(public)/   login, register, forgot-password, reset-password, verify-email (sin sesión)
src/app/(private)/  marco con barra lateral: Inicio, Hoy, listas, tareas, invitaciones, avisos, estadísticas, papelera, ajustes
src/app/(info)/     términos de uso y accesibilidad
src/app/bienvenida/ portada para quien entra sin sesión
src/components/     ui/ (primitivos) y layout/ (barra lateral, encabezado, pie)
src/features/       una carpeta por módulo (auth, dashboard, today, lists, tasks, command-palette…)
src/services/       llamadas a la API, una función por ruta
src/lib/ types/     utilidades (fechas, añadir rápido, validaciones) y tipos de la API
e2e/                pruebas Playwright y sus utilidades
```

Todas las llamadas pasan por `src/services/` (JSON y sesión por cookie `HttpOnly`). Los tipos de `src/types/api.js` (definiciones `@typedef`) copian las respuestas del contrato de la API (`TaskIn-Documentation/11-backend/API_CONTRACT.md`). El backend solo acepta cambios desde `FRONTEND_ORIGIN` (CORS y CSRF).
</details>

<details>
<summary><strong>Despliegue en Vercel</strong></summary>

El frontend y el backend son **dos proyectos de Vercel**, uno por repositorio, los dos en Frankfurt (`fra1`), la misma región que Neon.

El navegador solo habla con el dominio del frontend: Next.js reenvía `/api/v1/*` a la API (`API_PROXY_TARGET`, en `next.config.mjs`). Así la cookie de sesión (`SameSite=Lax`) es del mismo dominio. Con la API en otro dominio `*.vercel.app`, el navegador no la enviaría.

Vercel → Add New → Project → este repositorio (Framework: Next.js), con `NEXT_PUBLIC_API_URL=/api/v1` y `API_PROXY_TARGET=https://<dominio-del-backend>`.
</details>

### Documentación

Este repositorio no incluye documentación técnica (petición de la profesora, ADR-0002). Toda está en la carpeta independiente **TaskIn-Documentation**: `10-frontend/` para el frontend, y el resto de carpetas para requisitos, flujos, dominio, diseño y decisiones.
