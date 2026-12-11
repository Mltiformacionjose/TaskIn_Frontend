"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { errorMessage } from "@/services/errors";
import { getLists } from "@/services/lists";
/** @import { ListSummary, ListType, TaskList } from "@/types/api" */
import { ListCard, ListRow } from "./list-card";
import { normalize, plural } from "./list-summary";
import { NewListDialog } from "./new-list-dialog";
import styles from "./lists-screen.module.css";

/** @typedef {"all" | ListType} TypeFilter */
/** @typedef {"grid" | "list"} Layout */

/**
 * @typedef {{ status: "loading" } | { status: "error"; message: string } | { status: "ready"; lists: ListSummary[] }} Load
 */

/**
 * La lista por defecto primero; el resto, en el orden de la API.
 *
 * @param {ListSummary[]} lists
 */
function sortLists(lists) {
  return [...lists].sort((a, b) => Number(b.is_default) - Number(a.is_default));
}

/**
 * WF-002 Mis listas (RF-10): listas propias y compartidas del usuario.
 * Buscar, filtrar por tipo y cambiar de presentación se hace en el navegador:
 * organizan la vista y no tienen requisito funcional (NEX-DOC-007 §26).
 */
export function ListsScreen() {
  const [load, setLoad] = useState(/** @type {Load} */ ({ status: "loading" }));
  const [query, setQuery] = useState("");
  const [type, setType] = useState(/** @type {TypeFilter} */ ("all"));
  const [layout, setLayout] = useState(/** @type {Layout} */ ("grid"));
  const [created, setCreated] = useState(/** @type {TaskList | null} */ (null));

  const fetchLists = useCallback(() => {
    let active = true;
    getLists()
      .then((lists) => active && setLoad({ status: "ready", lists: sortLists(lists) }))
      .catch((error) => active && setLoad({ status: "error", message: errorMessage(error) }));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => fetchLists(), [fetchLists]);

  const lists = useMemo(() => (load.status === "ready" ? load.lists : []), [load]);
  const counts = {
    all: lists.length,
    personal: lists.filter((l) => l.list_type === "personal").length,
    shared: lists.filter((l) => l.list_type === "shared").length,
  };
  const visible = useMemo(() => {
    const q = normalize(query);
    return lists.filter((l) => (type === "all" || l.list_type === type) && (!q || normalize(l.name).includes(q)));
  }, [lists, query, type]);

  return (
    <>
      <PageHeader
        eyebrow="Organización"
        title="Mis listas"
        description="Accede a tus espacios personales y compartidos."
        actions={
          <NewListDialog
            onCreated={(list) => {
              setCreated(list);
              fetchLists();
            }}
          />
        }
      />

      {created && (
        <Alert tone="success">
          Lista «{created.name}» creada.{" "}
          <Link href={`/lists/${created.id}`} className={styles.strongLink}>
            Abrir la lista
          </Link>
          <Button variant="ghost" className={styles.retry} onClick={() => setCreated(null)}>
            Cerrar aviso
          </Button>
        </Alert>
      )}

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <label htmlFor="list-search" className="sr-only">
            Buscar una lista por nombre
          </label>
          <input
            id="list-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="⌕  Buscar una lista..."
            className={styles.searchInput}
          />
        </div>
        <Segmented
          label="Filtrar por tipo de lista"
          value={type}
          onChange={setType}
          options={[
            { value: "all", label: `Todas · ${counts.all}` },
            { value: "personal", label: `Personales · ${counts.personal}` },
            { value: "shared", label: `Compartidas · ${counts.shared}` },
          ]}
        />
        <Segmented
          label="Presentación"
          value={layout}
          onChange={setLayout}
          options={[
            { value: "grid", label: "Cuadrícula", glyph: "▦" },
            { value: "list", label: "Lista", glyph: "☷" },
          ]}
        />
      </div>

      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Tus espacios</h2>
        {load.status === "ready" && (
          <span className={styles.count} aria-live="polite">
            {visible.length === lists.length
              ? plural(lists.length, "lista")
              : `${visible.length} de ${plural(lists.length, "lista")}`}
          </span>
        )}
      </div>

      {load.status === "loading" && (
        <p role="status" className={styles.loading}>
          Cargando listas…
        </p>
      )}

      {load.status === "error" && (
        <Alert>
          {load.message}{" "}
          <Button
            variant="ghost"
            className={styles.retryList}
            onClick={() => {
              setLoad({ status: "loading" });
              fetchLists();
            }}
          >
            Reintentar
          </Button>
        </Alert>
      )}

      {load.status === "ready" && visible.length === 0 && (
        <div className={styles.empty}>
          {lists.length === 0
            ? "Todavía no tienes listas. Crea la primera con «Nueva lista»."
            : "Ninguna lista coincide con la búsqueda o el filtro."}
        </div>
      )}

      {load.status === "ready" &&
        visible.length > 0 &&
        (layout === "grid" ? (
          <ul className={styles.grid}>
            {visible.map((list) => (
              <li key={list.id} className={styles.gridItem}>
                <ListCard list={list} />
              </li>
            ))}
          </ul>
        ) : (
          <ul className={styles.rows}>
            {visible.map((list) => (
              <ListRow key={list.id} list={list} />
            ))}
          </ul>
        ))}
    </>
  );
}
