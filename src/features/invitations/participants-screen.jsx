"use client";

import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { LoadState } from "@/components/ui/load-state";
import { Panel } from "@/components/ui/panel";
import { useSession } from "@/features/auth/session-provider";
/** @import { TaskList } from "@/types/api" */
import { InviteForm } from "./participants/invite-form";
import { MembersPanel } from "./participants/members-panel";
import { OwnerInfo, PendingPanel } from "./participants/pending-panel";
import { canManageParticipants, useParticipants } from "./participants/use-participants";
import styles from "./participants-screen.module.css";

/**
 * WF-005 Gestionar participantes (RF-11, RF-12, RF-14, RF-15). Solo para el propietario de una
 * lista compartida: invitar por correo o usuario (D-13), expulsar (sus asignaciones se quitan, las
 * tareas quedan; CA-23), cancelar invitaciones pendientes y transferir la propiedad. Esta pantalla
 * solo compone: datos y acciones en `useParticipants`, cada panel en `participants/`.
 *
 * @param {{ listId: number }} props
 */
export function ParticipantsScreen({ listId }) {
  const { user } = useSession();
  const { load, reload, actionError, run, cancel } = useParticipants(listId, user.id);
  if (load.status !== "ready") return <LoadState load={load} loading="Cargando participantes…" onRetry={reload} />;

  const { list, members, pending } = load.data;
  if (!canManageParticipants(list, user.id)) {
    return (
      <>
        <ParticipantsHeader list={list} />
        <Alert>
          {list.list_type !== "shared"
            ? "Las listas personales no admiten participantes."
            : "Solo el propietario de la lista gestiona sus participantes."}
        </Alert>
      </>
    );
  }

  return (
    <>
      <ParticipantsHeader list={list} />
      {actionError && <Alert>{actionError}</Alert>}
      <div className={styles.layout}>
        <div className={styles.column}>
          <Panel title="Invitar a una persona" description="Busca a un usuario registrado por correo electrónico o nombre de usuario.">
            <InviteForm listId={list.id} onInvited={reload} />
          </Panel>
          <MembersPanel list={list} members={members} currentUserId={user.id} run={run} />
          <PendingPanel pending={pending} onCancel={cancel} />
        </div>
        <OwnerInfo />
      </div>
    </>
  );
}

/** @param {{ list: TaskList }} props */
function ParticipantsHeader({ list }) {
  return (
    <PageHeader
      eyebrow={
        <>
          <Link href="/lists" className={styles.crumbLink}>
            Mis listas
          </Link>{" "}
          /{" "}
          <Link href={`/lists/${list.id}`} className={styles.crumbLink}>
            {list.name}
          </Link>
        </>
      }
      title="Gestionar participantes"
      description="Administra quién forma parte de esta lista compartida."
      actions={
        <ButtonLink href={`/lists/${list.id}`} variant="ghost">
          ← Volver a la lista
        </ButtonLink>
      }
    />
  );
}
