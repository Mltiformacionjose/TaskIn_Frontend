import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatMoment } from "@/lib/dates";
import type { Notification } from "@/types/api";
import styles from "./notification-item.module.css";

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
        styles.item,
        unread ? styles.unread : styles.read,
      )}
    >
      <span
        aria-hidden="true"
        className={styles.icon}
      >
        {info.glyph}
      </span>
      <div className={styles.body}>
        <strong className={styles.title}>
          {info.title}
          {unread && <span className="sr-only"> (sin leer)</span>}
        </strong>
        <p className={styles.text}>{info.text}</p>
        <small className={styles.time}>
          {formatMoment(notification.created_at)} · {info.kind}
        </small>
      </div>
      <div className={styles.actions}>
        {info.href && (
          <Link href={info.href} className={styles.openLink}>
            {info.cta}
          </Link>
        )}
        <Button variant="ghost" onClick={() => onToggle(unread)}>
          {unread ? "Marcar como leída" : "Marcar como no leída"}
        </Button>
      </div>
    </li>
  );
}
