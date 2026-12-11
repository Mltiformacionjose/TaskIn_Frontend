/** @import { ReactNode } from "react" */
/** @import { Load } from "@/hooks/use-load" */
import { Alert } from "./alert";
import { Button } from "./button";
import styles from "./load-state.module.css";

/**
 * @template T
 * @typedef {Object} LoadStateProps
 * @property {Load<T>} load
 * @property {string} loading Texto mientras carga, p. ej. «Cargando listas…».
 * @property {() => void} onRetry
 * @property {(data: T) => ReactNode} [children] Qué mostrar con los datos. Sin él, solo muestra «cargando» o el error (retorno temprano).
 */

/**
 * Muestra «cargando», el error con «Reintentar» o el contenido.
 *
 * @template T
 * @param {LoadStateProps<T>} props
 */
export function LoadState({ load, loading, onRetry, children }) {
  if (load.status === "loading") {
    return (
      <p role="status" className={styles.message}>
        {loading}
      </p>
    );
  }
  if (load.status === "error") {
    return (
      <Alert>
        {load.message}{" "}
        <Button variant="ghost" className={styles.retry} onClick={onRetry}>
          Reintentar
        </Button>
      </Alert>
    );
  }
  return children ? <>{children(load.data)}</> : null;
}
