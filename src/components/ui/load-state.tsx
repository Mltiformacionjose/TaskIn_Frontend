import type { ReactNode } from "react";
import type { Load } from "@/hooks/use-load";
import { Alert } from "./alert";
import { Button } from "./button";
import styles from "./load-state.module.css";

type LoadStateProps<T> = {
  load: Load<T>;
  /** Texto mientras carga, p. ej. «Cargando listas…». */
  loading: string;
  onRetry: () => void;
  /** Qué mostrar con los datos. Sin él, solo muestra «cargando» o el error (retorno temprano). */
  children?: (data: T) => ReactNode;
};

/** Muestra «cargando», el error con «Reintentar» o el contenido. */
export function LoadState<T>({ load, loading, onRetry, children }: LoadStateProps<T>) {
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
