import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import styles from "./alert.module.css";

export type AlertTone = "danger" | "success";

const tones: Record<AlertTone, string> = {
  danger: styles.danger,
  success: styles.success,
};

type AlertProps = HTMLAttributes<HTMLDivElement> & {
  tone?: AlertTone;
};

/**
 * Mensaje general de un formulario (error del servidor, confirmación).
 * Los errores se anuncian a lectores de pantalla con role="alert";
 * las confirmaciones, con role="status".
 */
export function Alert({ tone = "danger", className, ...props }: AlertProps) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(styles.alert, tones[tone], className)}
      {...props}
    />
  );
}
