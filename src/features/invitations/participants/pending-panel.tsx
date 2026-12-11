import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { formatMoment } from "@/lib/dates";
import type { Invitation } from "@/types/api";

/** Invitaciones que aún no se han aceptado, con «Cancelar». */
export function PendingPanel({ pending, onCancel }: { pending: Invitation[]; onCancel: (invitation: Invitation) => void }) {
  return (
    <Panel title={`Invitaciones pendientes · ${pending.length}`}>
      {pending.length === 0 ? (
        <p className="text-sm text-muted">No hay invitaciones pendientes.</p>
      ) : (
        <ul className="flex flex-col">
          {pending.map((inv) => (
            <li key={inv.id} className="flex flex-wrap items-center gap-3 border-b border-line py-3 last:border-b-0">
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{inv.invited_username}</span>
              <Badge tone="warning">Pendiente</Badge>
              <span className="text-xs text-muted">Enviada {formatMoment(inv.created_at).toLowerCase()}</span>
              <Button
                variant="ghost"
                className="px-3 py-2"
                aria-label={`Cancelar la invitación de ${inv.invited_username}`}
                onClick={() => onCancel(inv)}
              >
                Cancelar
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-muted">Puedes cancelar una invitación mientras no haya sido aceptada.</p>
    </Panel>
  );
}

/** Lo que puede hacer el propietario y qué pasa al expulsar. */
export function OwnerInfo() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 @2xl:grid-cols-2 @4xl:grid-cols-[minmax(0,1fr)]">
      <Panel title="Permisos del propietario">
        <ul className="flex flex-col gap-2 text-sm">
          <li>✓ Invitar a nuevos participantes</li>
          <li>✓ Cancelar invitaciones pendientes</li>
          <li>✓ Expulsar participantes</li>
          <li>✓ Transferir la propiedad a un participante</li>
        </ul>
      </Panel>
      <Panel title="Importante">
        <p className="text-sm leading-normal text-muted">
          Al expulsar a alguien, sus asignaciones se eliminan de las tareas, pero las tareas permanecen en la lista.
        </p>
      </Panel>
    </div>
  );
}
