import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Pill } from "@/components/ui/pill";
import type { ListSummary } from "@/types/api";
import { LIST_TYPE_LABEL, listDescription, plural, progress } from "./list-summary";
import styles from "./list-card.module.css";

function ListIcon() {
  return (
    <span
      aria-hidden="true"
      className={styles.icon}
    >
      ▤
    </span>
  );
}

function ProgressBar({ value }: { value: number }) {
  // Decorativa: el mismo dato se lee en el texto de recuentos.
  return (
    <div aria-hidden="true" className={styles.progress}>
      <span className={styles.progressBar} style={{ width: `${value}%` }} />
    </div>
  );
}

function Counts({ list }: { list: ListSummary }) {
  const pending = list.task_count - list.done_count;
  return (
    <p className={styles.counts}>
      <span>{plural(list.task_count, "tarea")}</span>
      <span>{plural(list.done_count, "completada")}</span>
      <span>{plural(pending, "pendiente")}</span>
    </p>
  );
}

function Tags({ list }: { list: ListSummary }) {
  return (
    <span className={styles.tags}>
      <Badge>{LIST_TYPE_LABEL[list.list_type]}</Badge>
      {list.is_default && <Pill>Por defecto</Pill>}
    </span>
  );
}

/**
 * Tarjeta de WF-002 (vista Cuadrícula). Toda la tarjeta abre el detalle: el
 * enlace está en el título y se extiende a la tarjeta con un pseudoelemento,
 * así el lector de pantalla anuncia solo el nombre de la lista.
 */
export function ListCard({ list }: { list: ListSummary }) {
  return (
    <article className={styles.card}>
      <ListIcon />
      <h3 className={styles.title}>
        <Link href={`/lists/${list.id}`} className={styles.cardLink}>
          {list.name}
        </Link>
      </h3>
      <Tags list={list} />
      <p className={styles.description}>{listDescription(list)}</p>
      <div className={styles.footer}>
        <ProgressBar value={progress(list)} />
        <Counts list={list} />
        {list.list_type === "shared" && (
          <p className={styles.meta}>{plural(list.member_count, "participante")}</p>
        )}
      </div>
    </article>
  );
}

/** Fila de WF-002 (vista Lista): la misma información, en una línea. */
export function ListRow({ list }: { list: ListSummary }) {
  return (
    <li className={styles.row}>
      <div className={styles.rowMain}>
        <ListIcon />
        <div className={styles.rowText}>
          <h3 className={styles.rowTitle}>
            <Link href={`/lists/${list.id}`} className={styles.rowLink}>
              {list.name}
            </Link>
          </h3>
          <p className={styles.rowDescription}>{listDescription(list)}</p>
        </div>
      </div>
      <div className={styles.tags}>
        <Tags list={list} />
        {list.list_type === "shared" && (
          <span className={styles.meta}>{plural(list.member_count, "participante")}</span>
        )}
      </div>
      <div className={styles.rowSide}>
        <ProgressBar value={progress(list)} />
        <Counts list={list} />
      </div>
    </li>
  );
}
