import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { formatMoment } from "@/lib/dates";
/** @import { Invitation } from "@/types/api" */
import styles from "./pending-panel.module.css";

/**
 * Invitaciones que aún no se han aceptado, con «Cancelar».
 *
 * @param {{ pending: Invitation[]; onCancel: (invitation: Invitation) => void }} props
 */
export function PendingPanel({ pending, onCancel }) {
  return (
    <Panel title={`Invitaciones pendientes · ${pending.length}`}>
      {pending.length === 0 ? (
        <p className={styles.empty}>No hay invitaciones pendientes.</p>
      ) : (
        <ul className={styles.list}>
          {pending.map((inv) => (
            <li key={inv.id} className={styles.item}>
              <span className={styles.name}>{inv.invited_username}</span>
              <Badge tone="warning">Pendiente</Badge>
              <span className={styles.meta}>Enviada {formatMoment(inv.created_at).toLowerCase()}</span>
              <Button
                variant="ghost"
               
                aria-label={`Cancelar la invitación de ${inv.invited_username}`}
                onClick={() => onCancel(inv)}
              >
                Cancelar
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className={styles.note}>Puedes cancelar una invitación mientras no haya sido aceptada.</p>
    </Panel>
  );
}

/** Lo que puede hacer el propietario y qué pasa al expulsar. */
export function OwnerInfo() {
  return (
    <div className={styles.ownerInfo}>
      <Panel title="Permisos del propietario">
        <ul className={styles.rules}>
          <li>✓ Invitar a nuevos participantes</li>
          <li>✓ Cancelar invitaciones pendientes</li>
          <li>✓ Expulsar participantes</li>
          <li>✓ Transferir la propiedad a un participante</li>
        </ul>
      </Panel>
      <Panel title="Importante">
        <p className={styles.text}>
          Al expulsar a alguien, sus asignaciones se eliminan de las tareas, pero las tareas permanecen en la lista.
        </p>
      </Panel>
    </div>
  );
}
