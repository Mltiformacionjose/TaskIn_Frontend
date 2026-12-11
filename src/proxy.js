import { NextResponse } from "next/server";
/** @import { NextRequest } from "next/server" */

/**
 * Portada para visitantes (2026-12-01): quien abre `/` sin la cookie de sesión ve la bienvenida
 * (`app/bienvenida`) en la misma dirección; con la cookie, `/` es su Inicio, como siempre.
 *
 * Es una comprobación optimista, como indica la guía de Proxy de Next.js: solo mira si la cookie
 * existe. La sesión de verdad la valida la API; si la cookie está caducada, el Inicio pide
 * `/me`, recibe 401 y lleva a /login como hasta ahora.
 *
 * La cookie `taskin_session` es del dominio del frontend: en Vercel porque la API va por el proxy
 * de /api/v1 (next.config.mjs); en local porque las cookies de `localhost` no distinguen puertos.
 *
 * @param {NextRequest} request
 */
export function proxy(request) {
  if (!request.cookies.has("taskin_session")) {
    return NextResponse.rewrite(new URL("/bienvenida", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/",
};
