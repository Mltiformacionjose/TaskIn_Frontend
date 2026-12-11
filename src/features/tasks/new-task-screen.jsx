"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { useSession } from "@/features/auth/session-provider";
import { errorMessage } from "@/services/errors";
import { getList, getMembers } from "@/services/lists";
/** @import { ListMember, Task, TaskList } from "@/types/api" */
import { TaskForm } from "./task-form";
import shared from "@/styles/shared.module.css";
import styles from "./new-task-screen.module.css";

/**
 * @typedef {Object} Loaded
 * @property {TaskList} list
 * @property {ListMember[]} members
 */

const LIST_TYPE_LABEL = /** @type {const} */ ({ shared: "Lista compartida", personal: "Lista personal" });

/**
 * WF-004 Crear tarea: carga la lista y sus miembros y muestra el formulario.
 *
 * @param {{ listId: number }} props
 */
export function NewTaskScreen({ listId }) {
  const { user } = useSession();
  const [data, setData] = useState(/** @type {Loaded | null} */ (null));
  const [loadError, setLoadError] = useState(/** @type {string | null} */ (null));
  const [created, setCreated] = useState(/** @type {Task | null} */ (null));
  // Cambiar la clave vacía el formulario para crear otra tarea.
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([getList(listId), getMembers(listId)])
      .then(([list, members]) => active && setData({ list, members }))
      .catch((error) => active && setLoadError(errorMessage(error)));
    return () => {
      active = false;
    };
  }, [listId]);

  if (loadError) {
    return (
      <>
        <PageHeader title="Nueva tarea" />
        <Alert>{loadError}</Alert>
        <Link href="/lists" className={styles.backLink}>
          ← Volver a Mis listas
        </Link>
      </>
    );
  }

  if (!data) {
    return (
      <p role="status" className={shared.muted}>
        Cargando lista…
      </p>
    );
  }

  const { list, members } = data;
  const owner = members.find((m) => m.is_owner);
  /** @param {ListMember} m */
  const names = (m) => (m.user_id === user.id ? "Tú" : m.username);

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Link href="/lists" className={styles.crumbLink}>
              Mis listas
            </Link>{" "}
            /{" "}
            <Link href={`/lists/${list.id}`} className={styles.crumbLink}>
              {list.name}
            </Link>{" "}
            / Tareas
          </>
        }
        title="Nueva tarea"
        description={`Añade una tarea a la lista ${list.name}.`}
        actions={<Badge>{LIST_TYPE_LABEL[list.list_type]}</Badge>}
      />

      <div className={styles.layout}>
        <Panel title="Información de la tarea" description="Completa los datos principales para crearla.">
          {created && (
            <Alert tone="success">
              Tarea «{created.title}» creada.{" "}
              <Button variant="ghost" className={styles.retry} onClick={() => setCreated(null)}>
                Cerrar aviso
              </Button>
            </Alert>
          )}
          <TaskForm
            key={formKey}
            list={list}
            members={members}
            currentUserId={user.id}
            onSaved={(task) => {
              setCreated(task);
              setFormKey((k) => k + 1);
            }}
          />
        </Panel>

        <div className={styles.tips}>
          <Panel title="Se añadirá a">
            <div className={styles.tip}>
              <span
                aria-hidden="true"
                className={styles.tipIcon}
              >
                ▤
              </span>
              <div>
                <strong className={styles.tipTitle}>{list.name}</strong>
                <small className={styles.tipText}>{LIST_TYPE_LABEL[list.list_type]}</small>
              </div>
            </div>
            <p className={styles.note}>
              Propietario: {owner ? names(owner) : "—"}
              {list.list_type === "shared" && <> · Participantes: {members.map(names).join(", ")}.</>}
            </p>
          </Panel>
          {list.list_type === "personal" && (
            <Panel title="Lista personal">
              <p className={styles.help}>
                Las asignaciones solo están disponibles en listas compartidas.
              </p>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
