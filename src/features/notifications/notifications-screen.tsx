"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import { useInboxCounts } from "@/features/inbox/inbox-counts";
import { plural } from "@/features/lists/list-summary";
import { useLoad } from "@/hooks/use-load";
import { errorMessage } from "@/services/errors";
import { getNotifications, markNotification } from "@/services/notifications";
import type { Notification } from "@/types/api";
import { NotificationItem } from "./notification-item";

type Filter = "all" | "unread";

/**
 * WF-006 Notificaciones (RF-33): avisos de los últimos 30 días, del más
 * reciente al más antiguo, con marca de leído. Al abrir la pantalla el backend
 * crea los avisos de vencimiento que falten (ADR-0010).
 */
export function NotificationsScreen() {
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { report: reportCounts } = useInboxCounts();
  const { load, reload } = useLoad(getNotifications);

  const notifications = load.status === "ready" ? load.data : [];
  const unread = notifications.filter((n) => !n.read_at);

  // El contador de la barra lateral sale de estos mismos datos: sin otra petición.
  useEffect(() => {
    if (load.status === "ready") reportCounts({ unread: load.data.filter((n) => !n.read_at).length });
  }, [load, reportCounts]);

  const run = async (action: () => Promise<unknown>) => {
    setError(null);
    setPending(true);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(false);
      reload();
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Actividad"
        title="Notificaciones"
        description="Consulta avisos sobre tus tareas y listas compartidas."
        actions={
          <Button
            variant="secondary"
            disabled={pending || unread.length === 0}
            onClick={() => run(() => Promise.all(unread.map((n) => markNotification(n.id, true))))}
          >
            Marcar todas como leídas
          </Button>
        }
      />
      {error && <Alert>{error}</Alert>}
      {load.status !== "ready" ? (
        <LoadState load={load} loading="Cargando notificaciones…" onRetry={reload} />
      ) : (
        <NotificationsPanel
          all={load.data}
          unreadCount={unread.length}
          filter={filter}
          onFilter={setFilter}
          onToggle={(n, read) => run(() => markNotification(n.id, read))}
        />
      )}
    </>
  );
}

type PanelProps = {
  all: Notification[];
  unreadCount: number;
  filter: Filter;
  onFilter: (filter: Filter) => void;
  onToggle: (notification: Notification, read: boolean) => void;
};

/** Filtro, avisos y la nota sobre los ajustes. */
function NotificationsPanel({ all, unreadCount, filter, onFilter, onToggle }: PanelProps) {
  const visible = filter === "unread" ? all.filter((n) => !n.read_at) : all;
  return (
    <Panel
      title={
        <Segmented
          label="Filtrar notificaciones"
          value={filter}
          onChange={onFilter}
          options={[
            { value: "all", label: "Todas" },
            { value: "unread", label: `No leídas · ${unreadCount}` },
          ]}
        />
      }
      actions={<span className="text-sm text-muted">{plural(visible.length, "notificación", "notificaciones")}</span>}
    >
      {visible.length === 0 ? (
        <p className="rounded-panel border border-dashed border-line p-6 text-center text-sm text-muted">
          {filter === "unread" ? "No tienes avisos sin leer." : "No tienes avisos de los últimos 30 días."}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((n) => (
            <NotificationItem key={n.id} notification={n} onToggle={(read) => onToggle(n, read)} />
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs leading-normal text-muted">
        Las notificaciones se generan según tus preferencias generales. Al desactivarlas en{" "}
        <Link href="/settings" className="text-accent-text underline underline-offset-2 hover:decoration-2">
          Ajustes
        </Link>
        , no se generan avisos nuevos. La recuperación de contraseña seguirá funcionando.
      </p>
    </Panel>
  );
}
