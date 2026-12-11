"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DATA_CHANGED_EVENT } from "@/lib/data-events";
import { errorMessage } from "@/services/errors";

/**
 * @template T
 * @typedef {{ status: "loading" }
 *   | { status: "error"; message: string; error: unknown }
 *   | { status: "ready"; data: T }} Load
 */

/**
 * Carga datos de la API al montar y cada vez que cambia `key` (p. ej. el id
 * de la lista o el filtro). `reload()` vuelve a pedirlos sin pasar por
 * «cargando»: los datos visibles se mantienen hasta que llegan los nuevos. También vuelve a
 * pedirlos con el aviso de «datos cambiados» (`notifyDataChanged`).
 *
 * @template T
 * @param {() => Promise<T>} fetcher
 * @param {string | number} [key]
 */
export function useLoad(fetcher, key = "") {
  const [load, setLoad] = useState(/** @type {Load<T>} */ ({ status: "loading" }));
  const [version, setVersion] = useState(0);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let active = true;
    fetcherRef
      .current()
      .then((data) => active && setLoad({ status: "ready", data }))
      .catch((error) => active && setLoad({ status: "error", message: errorMessage(error), error }));
    return () => {
      active = false;
    };
  }, [key, version]);

  // Algo se ha creado o cambiado fuera de esta pantalla (paleta Ctrl+K, «Hoy»): se vuelve a pedir.
  useEffect(() => {
    const onChange = () => setVersion((v) => v + 1);
    window.addEventListener(DATA_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, onChange);
  }, []);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { load, reload };
}
