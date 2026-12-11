import Link from "next/link";
/** @import { ButtonHTMLAttributes, ComponentProps } from "react" */
import { cn } from "@/lib/cn";
import styles from "./button.module.css";

/** @typedef {"primary" | "secondary" | "ghost" | "danger"} ButtonVariant */

/** @type {Record<ButtonVariant, string>} */
const variants = {
  primary: styles.primary,
  secondary: styles.secondary,
  ghost: styles.ghost,
  danger: styles.danger,
};

/**
 * Clases de un botón; permite dar el mismo aspecto a un enlace.
 *
 * @param {ButtonVariant} [variant]
 * @param {string} [className]
 */
export function buttonClasses(variant = "primary", className) {
  return cn(styles.button, variants[variant], className);
}

/** @typedef {ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }} ButtonProps */

/** @param {ButtonProps} props */
export function Button({ variant = "primary", className, type = "button", ...props }) {
  return <button type={type} className={buttonClasses(variant, className)} {...props} />;
}

/** @typedef {ComponentProps<typeof Link> & { variant?: ButtonVariant }} ButtonLinkProps */

/**
 * Enlace de navegación con aspecto de botón.
 *
 * @param {ButtonLinkProps} props
 */
export function ButtonLink({ variant = "primary", className, ...props }) {
  return <Link className={buttonClasses(variant, className)} {...props} />;
}
