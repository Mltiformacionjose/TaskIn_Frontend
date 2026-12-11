"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
/** @import { ReactNode } from "react" */
import { getReceivedInvitations } from "@/services/invitations";
import { getNotifications } from "@/services/notifications";

/** @typedef {"invitations" | "unread"} Counter */
/** @typedef {Record<Counter, number>} Counts */

/**
 * @typedef {Object} InboxActions
 * @property {(which?: Counter) => void} refresh Vuelve a pedir uno de los contadores, o los dos.
 * @property {(counts: Partial<Counts>) => void} report Una pantalla que ya tiene los datos (Avisos, Invitaciones) da el número sin otra petición.
 */

/** @typedef {Counts & InboxActions} InboxCounts */

const InboxContext = createContext(/** @type {InboxCounts} */ ({ invitations: 0, unread: 0, refresh: () => {}, report: () => {} }));

/**
 * Contadores de la barra lateral («Invitaciones» y «Notificaciones»).
 *
 * @returns {InboxCounts}
 */
export function useInboxCounts() {
  return useContext(InboxContext);
}

/** Un contador se vuelve a pedir al cambiar de pantalla si tiene más de esto (paso 3, 2026-11-27). */
const FRESH_MS = 30_000;

/**
 * La pantalla que ya pide esos datos y los da con `report`.
 *
 * @type {Record<Counter, string>}
 */
const OWNER_PATH = { invitations: "/invitations", unread: "/notifications" };

/** @type {Record<Counter, () => Promise<number>>} */
const FETCH = {
  invitations: () => getReceivedInvitations().then((list) => list.length),
  unread: () => getNotifications().then((list) => list.filter((n) => !n.read_at).length),
};

/**
 * Antes se pedían las dos listas completas en cada cambio de pantalla (dos peticiones por clic).
 * Ahora cada contador se pide al entrar, al cambiar de pantalla solo si tiene más de 30 s, al
 * volver a la pestaña y tras una acción (`refresh`). En Avisos e Invitaciones lo da la propia
 * pantalla (`report`). Si una petición falla, el contador se queda como estaba: es una ayuda.
 *
 * @param {{ children: ReactNode }} props
 */
export function InboxCountsProvider({ children }) {
  const pathname = usePathname();
  const [counts, setCounts] = useState(/** @type {Counts} */ ({ invitations: 0, unread: 0 }));
  const fetchedAt = useRef(/** @type {Record<Counter, number>} */ ({ invitations: 0, unread: 0 }));

  const load = useCallback((/** @type {Counter[]} */ which) => {
    for (const counter of which) {
      fetchedAt.current[counter] = Date.now();
      FETCH[counter]()
        .then((n) => setCounts((c) => ({ ...c, [counter]: n })))
        .catch(() => {
          fetchedAt.current[counter] = 0;
        });
    }
  }, []);

  const refresh = useCallback((/** @type {Counter | undefined} */ which) => load(which ? [which] : ["invitations", "unread"]), [load]);

  const report = useCallback((/** @type {Partial<Counts>} */ partial) => {
    for (const counter of /** @type {Counter[]} */ (Object.keys(partial))) fetchedAt.current[counter] = Date.now();
    setCounts((c) => ({ ...c, ...partial }));
  }, []);

  // Al cambiar de pantalla: solo lo que esté viejo y no lo dé la propia pantalla.
  useEffect(() => {
    const now = Date.now();
    load(
      (/** @type {Counter[]} */ (["invitations", "unread"])).filter(
        (c) => pathname !== OWNER_PATH[c] && now - fetchedAt.current[c] > FRESH_MS,
      ),
    );
  }, [pathname, load]);

  // Al volver a la pestaña puede haber avisos nuevos.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") load(["invitations", "unread"]);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [load]);

  return <InboxContext.Provider value={{ ...counts, refresh, report }}>{children}</InboxContext.Provider>;
}
