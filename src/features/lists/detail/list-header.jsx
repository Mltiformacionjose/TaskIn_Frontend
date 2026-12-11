"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { useToast } from "@/components/ui/toast";
import { deleteList, leaveList, restoreList } from "@/services/lists";
/** @import { TaskList } from "@/types/api" */
import { EditListDialog } from "../edit-list-dialog";
import { LIST_TYPE_LABEL, plural } from "../list-summary";
import styles from "./list-header.module.css";

/**
 * @typedef {Object} ListHeaderProps
 * @property {TaskList} list
 * @property {boolean} isOwner
 * @property {number} taskCount
 * @property {() => void} onSaved
 */

/**
 * Título de la lista con sus acciones: invitar, editar, abandonar o eliminar, según quién mira.
 *
 * @param {ListHeaderProps} props
 */
export function ListHeader({ list, isOwner, taskCount, onSaved }) {
  const shared = list.list_type === "shared";
  return (
    <PageHeader
      eyebrow={
        <>
          <Link href="/lists" className={styles.crumbLink}>
            Mis listas
          </Link>{" "}
          / {shared ? "Compartidas" : "Personales"}
        </>
      }
      title={list.name}
      description={list.description ?? (list.is_default ? "Tus tareas que no pertenecen a otra lista." : undefined)}
      actions={
        <div className={styles.actions}>
          <Badge>{LIST_TYPE_LABEL[list.list_type]}</Badge>
          {shared && isOwner && (
            <ButtonLink href={`/lists/${list.id}/participants`} variant="secondary">
              <span aria-hidden="true">＋</span> Invitar
            </ButtonLink>
          )}
          {isOwner && <EditListDialog list={list} onSaved={onSaved} />}
          {shared && !isOwner && <LeaveListButton list={list} />}
          {isOwner && !list.is_default && <DeleteListButton list={list} taskCount={taskCount} />}
        </div>
      }
    />
  );
}

/** @param {{ list: TaskList }} props */
function LeaveListButton({ list }) {
  const router = useRouter();
  return (
    <ConfirmButton
      label="Abandonar lista"
      title="¿Abandonar esta lista?"
      confirmLabel="Abandonar lista"
      pendingLabel="Saliendo…"
      onConfirm={async () => {
        await leaveList(list.id);
        router.push("/lists");
      }}
    >
      Dejarás de ver «{list.name}» y de ser responsable de sus tareas. Las tareas se quedan en la lista.
      Para volver, el propietario tendrá que invitarte de nuevo.
    </ConfirmButton>
  );
}

/**
 * Envía la lista a la papelera y ofrece «Deshacer» sin pasar por ella (RF-18).
 *
 * @param {{ list: TaskList; taskCount: number }} props
 */
function DeleteListButton({ list, taskCount }) {
  const router = useRouter();
  const toast = useToast();

  const remove = async () => {
    await deleteList(list.id);
    router.push("/lists");
    toast.show({
      message: `Lista «${list.name}» enviada a la papelera.`,
      action: {
        label: "Deshacer",
        run: async () => {
          await restoreList(list.id);
          router.push(`/lists/${list.id}`);
        },
      },
    });
  };

  return (
    <ConfirmButton label="Eliminar lista" title="¿Eliminar esta lista?" confirmLabel="Eliminar lista" pendingLabel="Eliminando…" onConfirm={remove}>
      «{list.name}» irá a la papelera con sus {plural(taskCount, "tarea")}: nadie la verá, pero
      podrás recuperarla con todo durante 30 días. Después se borrará definitivamente.
    </ConfirmButton>
  );
}
