import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatMoment } from "@/lib/dates";
import type { Notification } from "@/types/api";

/** Texto de cada tipo de aviso (NEX-DOC-001 §7, alcance del MVP). */
export function describe(n: Notification): { glyph: string; title: string; text: string; kind: string; href?: string; cta?: string } {
  const task = `«${n.task_title ?? "una tarea"}»`;
  const list = n.list_name ? `«${n.list_name}»` : "una lista";
  switch (n.notification_type) {
    case "task_assigned":
      return {
        glyph: "✓",
        title: "Te han asignado una tarea",
        text: `Tienes asignada ${task} en ${list}.`,
        kind: "Tarea asignada",
        href: n.list_id && n.task_id ? `/lists/${n.list_id}/tasks/${n.task_id}` : undefined,
        cta: "Ver tarea",
      };
    case "task_overdue":
      return {
        glyph: "◷",
        title: "Tienes una tarea vencida",
        text: `${task} ha superado su fecha de vencimiento.`,
        kind: "Tarea vencida",
        href: n.list_id && n.task_id ? `/lists/${n.list_id}/tasks/${n.task_id}` : undefined,
        cta: "Ver tarea",
      };
    case "invitation_received":
      return {
        glyph: "✉",
        title: "Nueva invitación",
        text: `Has recibido una invitación para participar en ${list}.`,
        kind: "Invitación recibida",
        href: "/invitations",
        cta: "Ver invitación",
      };
  }
}

export function NotificationItem({ notification, onToggle }: { notification: Notification; onToggle: (read: boolean) => void }) {
  const info = describe(notification);
  const unread = !notification.read_at;
  return (
    <li
      className={cn(
        "flex flex-wrap items-start gap-[13px] rounded-xl border p-4",
        unread ? "border-accent-border bg-accent-tint" : "border-line bg-panel-2",
      )}
    >
      <span
        aria-hidden="true"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-[9px] bg-panel text-lg text-accent-text"
      >
        {info.glyph}
      </span>
      <div className="min-w-0 flex-1">
        <strong className="block text-sm">
          {info.title}
          {unread && <span className="sr-only"> (sin leer)</span>}
        </strong>
        <p className="mt-1 text-sm text-fg">{info.text}</p>
        <small className="mt-1 block text-xs text-muted">
          {formatMoment(notification.created_at)} · {info.kind}
        </small>
      </div>
      <div className="flex flex-wrap gap-2">
        {info.href && (
          <Link href={info.href} className="rounded-[9px] px-3 py-2 text-xs font-bold text-accent-text underline underline-offset-2 hover:decoration-2">
            {info.cta}
          </Link>
        )}
        <Button variant="ghost" className="px-3 py-2" onClick={() => onToggle(unread)}>
          {unread ? "Marcar como leída" : "Marcar como no leída"}
        </Button>
      </div>
    </li>
  );
}
