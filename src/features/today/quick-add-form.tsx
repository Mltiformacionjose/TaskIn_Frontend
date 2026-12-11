"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useSession } from "@/features/auth/session-provider";
import { notifyDataChanged } from "@/lib/data-events";
import { formatShortDate, todayIso } from "@/lib/dates";
import { parseQuickAdd } from "@/lib/quick-add";
import { errorMessage } from "@/services/errors";
import { createTask } from "@/services/tasks";
import type { ListSummary } from "@/types/api";

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Añadir rápido escribiendo: «Llamar al dentista #Casa». Sin fecha escrita, es para hoy. En una
 * lista compartida se asigna a quien la crea: si no, no saldría en «Hoy».
 */
export function QuickAddForm({ lists, onCreated }: { lists: ListSummary[]; onCreated: () => void }) {
  const toast = useToast();
  const { user } = useSession();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const parsed = parseQuickAdd(text, lists, startOfToday());
  const list = parsed.list ? lists.find((l) => l.id === parsed.list?.id) : undefined;
  const due = parsed.dueDate ?? todayIso();
  const shared = list?.list_type === "shared";

  const submit = async (event: FormEvent) => {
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
    <form onSubmit={submit} className="rounded-panel border border-line bg-panel p-4">
      <label htmlFor="today-quick-add" className="text-sm font-semibold">
        Añadir una tarea
      </label>
      <div className="mt-2 flex flex-wrap gap-2.5">
        <input
          id="today-quick-add"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Llamar al dentista #Casa"
          aria-describedby="today-quick-add-hint"
          maxLength={200}
          className="min-w-0 flex-1 basis-60 rounded-[9px] border border-line bg-panel-2 px-3.5 py-2.5 text-sm text-fg outline-none placeholder:text-muted focus-visible:border-accent"
        />
        <Button type="submit" disabled={pending || !parsed.title}>
          {pending ? "Añadiendo…" : "Añadir"}
        </Button>
      </div>
      <p id="today-quick-add-hint" className="mt-2 text-xs text-muted">
        {hint}
      </p>
      {error && <Alert>{error}</Alert>}
    </form>
  );
}
