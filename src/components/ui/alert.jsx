/** @import { HTMLAttributes } from "react" */
import { cn } from "@/lib/cn";
import styles from "./alert.module.css";

/** @typedef {"danger" | "success"} AlertTone */

/** @type {Record<AlertTone, string>} */
const tones = {
  danger: styles.danger,
  success: styles.success,
};

/** @typedef {HTMLAttributes<HTMLDivElement> & { tone?: AlertTone }} AlertProps */

/**
 * Mensaje general de un formulario (error del servidor, confirmación).
 * Los errores se anuncian a lectores de pantalla con role="alert";
 * las confirmaciones, con role="status".
 *
 * @param {AlertProps} props
 */
export function Alert({ tone = "danger", className, ...props }) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(styles.alert, tones[tone], className)}
      {...props}
    />
  );
}
