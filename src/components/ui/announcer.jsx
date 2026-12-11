"use client";

import { useEffect, useState } from "react";
import { ANNOUNCE_EVENT } from "@/lib/announce";

/** Región viva, invisible, que lee en voz alta los mensajes de `announce()` (WCAG 4.1.3). */
export function Announcer() {
  const [message, setMessage] = useState({ id: 0, text: "" });
  useEffect(() => {
    /** @param {Event} event */
    const onAnnounce = (event) => {
      const text = (/** @type {CustomEvent<string>} */ (event)).detail;
      setMessage((m) => ({ id: m.id + 1, text }));
    };
    window.addEventListener(ANNOUNCE_EVENT, onAnnounce);
    return () => window.removeEventListener(ANNOUNCE_EVENT, onAnnounce);
  }, []);
  return (
    <div role="status" aria-label="Avisos para lectores de pantalla" className="sr-only">
      {/* La clave nueva hace que se lea también un mensaje repetido. */}
      <span key={message.id}>{message.text}</span>
    </div>
  );
}
