"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
/** @import { ReactNode } from "react" */
import { getCurrentUser, logout as logoutRequest } from "@/services/auth";
import { ApiError } from "@/services/errors";
/** @import { User } from "@/types/api" */
import styles from "./session-provider.module.css";

/**
 * @typedef {Object} Session
 * @property {User} user
 * @property {() => Promise<void>} logout
 * @property {(user: User) => void} setUser Sustituye los datos del usuario tras cambiar el perfil (RF-05).
 */

const SessionContext = createContext(/** @type {Session | null} */ (null));

/**
 * Usuario de la sesión actual. Solo se usa dentro de las rutas privadas.
 *
 * @returns {Session}
 */
export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession debe usarse dentro de <SessionProvider>.");
  return session;
}

/**
 * Comprueba la sesión al entrar en una ruta privada y, si no hay sesión,
 * lleva a /login. Es solo comodidad de navegación: la autorización real la
 * aplica el backend en cada petición (ADR-0008, Pendiente).
 *
 * @param {{ children: ReactNode }} props
 */
export function SessionProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(/** @type {User | null} */ (null));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((current) => active && setUser(current))
      .catch((error) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) router.replace("/login");
        else setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [router]);

  if (failed) {
    return (
      <p role="alert" className={styles.message}>
        No se pudo comprobar tu sesión. Recarga la página para intentarlo de nuevo.
      </p>
    );
  }

  if (!user) {
    return (
      <p role="status" className={styles.loading}>
        Comprobando sesión…
      </p>
    );
  }

  const logout = async () => {
    try {
      await logoutRequest();
    } finally {
      // Aunque la petición falle (sesión ya caducada), se sale siempre a /login.
      window.location.replace("/login");
    }
  };

  return <SessionContext.Provider value={{ user, logout, setUser }}>{children}</SessionContext.Provider>;
}
