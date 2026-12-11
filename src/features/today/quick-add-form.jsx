"use client";

import { useState } from "react";
/** @import { FormEvent } from "react" */
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useSession } from "@/features/auth/session-provider";
import { notifyDataChanged } from "@/lib/data-events";
import { formatShortDate, todayIso } from "@/lib/dates";
import { parseQuickAdd } from "@/lib/quick-add";
import { errorMessage } from "@/services/errors";
import { createTask } from "@/services/tasks";
/** @import { ListSummary } from "@/types/api" */
import styles from "./quick-add-form.module.css";

/** @returns {Date} */
function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Añadir rápido escribiendo: «Llamar al dentista #Casa». Sin fecha escrita, es para hoy. En una
 * lista compartida se asigna a quien la crea: si no, no saldría en «Hoy».
 *
 * @param {{ lists: ListSummary[]; onCreated: () => void }} props
 */
export function QuickAddForm({ lists, onCreated }) {
  const toast = useToast();
  const { user } = useSession();
  const [text, setText] = useState("");
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const [pending, setPending] = useState(false);

  const parsed = parseQuickAdd(text, lists, startOfToday());
  const list = parsed.list ? lists.find((l) => l.id === parsed.list?.id) : undefined;
  const due = parsed.dueDate ?? todayIso();
  const shared = list?.list_type === "shared";

  /** @param {FormEvent} event */
  const submit = async (event) => {
    event.preventDefault();
    if (!parsed.title) return;
    if (!list) {
      setError(`No hay una sola lista que empiece por «${parsed.unknownList}». Escribe más letras del nombre.`);
      return;
    }
    setPending(true);
    setError(null);
    try {
      await createTask(list.id, { title: parsed.title.slice(0, 150), description: null, due_date: due, assignee_ids: shared ? [user.id] : [] });
      setText("");
      notifyDataChanged();
      onCreated();
      toast.show({ message: `Tarea «${parsed.title}» añadida a «${list.name}».` });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(false);
    }
  };

  const hint = parsed.title
    ? `Se creará «${parsed.title}» para el ${formatShortDate(due)}${list ? ` en «${list.name}»` : ""}${shared ? ", asignada a ti" : ""}.`
    : "Sin fecha, la tarea es para hoy. Puedes escribir «mañana», «el viernes» o «15/12», y la lista con «#».";

  return (
    <form onSubmit={submit} className={styles.form}>
      <label htmlFor="today-quick-add" className={styles.label}>
        Añadir una tarea
      </label>
      <div className={styles.row}>
        <input
          id="today-quick-add"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Llamar al dentista #Casa"
          aria-describedby="today-quick-add-hint"
          maxLength={200}
          className={styles.input}
        />
        <Button type="submit" disabled={pending || !parsed.title}>
          {pending ? "Añadiendo…" : "Añadir"}
        </Button>
      </div>
      <p id="today-quick-add-hint" className={styles.hint}>
        {hint}
      </p>
      {error && <Alert>{error}</Alert>}
    </form>
  );
}
