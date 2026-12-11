"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { FocusInvalid } from "@/components/ui/focus-invalid";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { Pill } from "@/components/ui/pill";
import { LIMITS, hasErrors, validateTaskCreate } from "@/lib/validation";
/** @import { FieldErrors } from "@/lib/validation" */
import { ApiError, errorMessage } from "@/services/errors";
import { createTask, updateTask } from "@/services/tasks";
/** @import { ListMember, Task, TaskCreateInput, TaskList, TaskStatus } from "@/types/api" */
import { STATUS_ORDER, TASK_STATUS } from "./status";
import styles from "./task-form.module.css";

/** @typedef {TaskCreateInput & { status: TaskStatus }} TaskValues */

/**
 * @typedef {Object} TaskFormState
 * @property {TaskValues} values
 * @property {FieldErrors<TaskValues>} errors
 * @property {string} [formError]
 * @property {boolean} [conflict] RF-29: otra persona cambió la tarea mientras se editaba.
 */

/** @type {TaskValues} */
const emptyValues = { title: "", description: null, due_date: null, assignee_ids: [], status: "todo" };

/** @type {(keyof TaskValues)[]} */
const FIELDS = ["title", "description", "due_date", "assignee_ids", "status"];

/**
 * @param {unknown} value
 * @returns {value is TaskStatus}
 */
function isStatus(value) {
  return typeof value === "string" && value in TASK_STATUS;
}

/**
 * @typedef {Object} TaskFormProps
 * @property {TaskList} list
 * @property {ListMember[]} members
 * @property {number} currentUserId
 * @property {Task} [task] Con `task`, el formulario edita esa tarea (WF-004 modo edición).
 * @property {(task: Task) => void} onSaved
 * @property {() => void} [onReload] Recarga la tarea tras un conflicto de edición (RF-29).
 */

/**
 * Formulario de WF-004, para crear y para editar. Al crear, el estado inicial
 * lo fija el backend («Por hacer», CA-20); al editar se puede cambiar
 * libremente (RF-22). Los responsables solo aparecen en listas compartidas y
 * solo se puede elegir a miembros de la lista (CA-08, CA-17, CA-18). Si la
 * lista exige fecha límite (RF-28), la fecha es obligatoria.
 *
 * @param {TaskFormProps} props
 */
export function TaskForm({ list, members, currentUserId, task, onSaved, onReload }) {
  const shared = list.list_type === "shared";
  const editing = task !== undefined;
  const dateRequired = list.due_date_required;
  /** @type {TaskValues} */
  const initialValues = task
    ? {
        title: task.title,
        description: task.description,
        due_date: task.due_date,
        assignee_ids: task.assignee_ids,
        status: task.status,
      }
    : emptyValues;

  const [state, formAction, pending] = useActionState(
    /**
     * @param {TaskFormState} _prev
     * @param {FormData} formData
     * @returns {Promise<TaskFormState>}
     */
    async (_prev, formData) => {
      const status = formData.get("status");
      /** @type {TaskValues} */
      const values = {
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? "") || null,
        due_date: String(formData.get("due_date") ?? "") || null,
        assignee_ids: shared ? formData.getAll("assignee_ids").map(Number) : [],
        status: isStatus(status) ? status : initialValues.status,
      };
      const errors = validateTaskCreate(values);
      // RF-28: la lista exige fecha (el backend también lo comprueba).
      if (dateRequired && !values.due_date) errors.due_date = "Esta lista exige fecha límite en cada tarea.";
      if (hasErrors(errors)) return { values, errors };
      try {
        const { status: newStatus, ...fields } = values;
        const saved = task
          ? await updateTask(task.id, { ...fields, status: newStatus, expected_updated_at: task.updated_at })
          : await createTask(list.id, fields);
        onSaved(saved);
        return { values: task ? values : emptyValues, errors: {} };
      } catch (error) {
        if (error instanceof ApiError && error.code === "edit_conflict")
          return { values, errors: {}, formError: errorMessage(error), conflict: true };
        const field = error instanceof ApiError ? FIELDS.find((f) => error.fields.includes(f)) : undefined;
        if (field) return { values, errors: { [field]: errorMessage(error) } };
        return { values, errors: {}, formError: errorMessage(error) };
      }
    },
    { values: initialValues, errors: {} },
  );

  const initial = TASK_STATUS.todo;

  return (
    <form action={formAction} noValidate>
      <FocusInvalid errors={state.errors} />
      {state.formError && (
        <Alert>
          {state.formError}
          {state.conflict && onReload && (
            <>
              {" "}
              <button type="button" onClick={onReload} className={styles.inlineButton}>
                Cargar la versión actual
              </button>
            </>
          )}
        </Alert>
      )}
      <TextField
        label="Título *"
        name="title"
        placeholder="Ej. Preparar presentación del proyecto"
        maxLength={LIMITS.taskTitleMax}
        defaultValue={state.values.title}
        error={state.errors.title}
        required
      />
      <TextAreaField
        label="Descripción"
        optional
        name="description"
        placeholder="Añade detalles, instrucciones o información útil..."
        maxLength={LIMITS.taskDescriptionMax}
        defaultValue={state.values.description ?? ""}
        error={state.errors.description}
      />
      <div className={styles.fields}>
        <TextField
          label={dateRequired ? "Fecha de vencimiento *" : "Fecha de vencimiento"}
          optional={!dateRequired}
          name="due_date"
          type="date"
          defaultValue={state.values.due_date ?? ""}
          hint={
            dateRequired
              ? "Esta lista exige fecha límite en cada tarea."
              : editing
                ? "Déjala vacía para quitar la fecha."
                : "Puedes crear tareas sin fecha y añadirla más adelante."
          }
          error={state.errors.due_date}
          required={dateRequired}
        />
        {editing ? (
          <div className={styles.field}>
            <label htmlFor="task-status" className={styles.label}>
              Estado
            </label>
            <select
              id="task-status"
              name="status"
              defaultValue={state.values.status}
              className={styles.select}
            >
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {TASK_STATUS[s].label}
                </option>
              ))}
            </select>
            <small className={styles.help}>Puedes pasar de un estado a otro libremente.</small>
          </div>
        ) : (
          <div className={styles.field}>
            <p className={styles.label2}>Estado inicial</p>
            <Pill tone={initial.tone} className={styles.statusPill}>
              {initial.label}
            </Pill>
            <small className={styles.help}>Al crear, la tarea comienza en este estado.</small>
          </div>
        )}
      </div>

      {shared && (
        <fieldset className={styles.field} aria-describedby="assignees-hint">
          <legend className={styles.legend}>
            Responsables <span className={styles.optional}>Opcional</span>
          </legend>
          <div className={styles.people}>
            {members.map((member) => (
              <label key={member.user_id} className={styles.person}>
                <input
                  type="checkbox"
                  name="assignee_ids"
                  value={member.user_id}
                  defaultChecked={state.values.assignee_ids.includes(member.user_id)}
                  className="sr-only"
                />
                <span
                  className={styles.personChip}
                >
                  {member.username}
                  {member.user_id === currentUserId && " · Tú"}
                </span>
              </label>
            ))}
          </div>
          <small id="assignees-hint" className={styles.help}>
            Solo puedes asignar miembros que pertenezcan a esta lista compartida.
          </small>
          {state.errors.assignee_ids && (
            <p role="alert" className={styles.error}>
              {state.errors.assignee_ids}
            </p>
          )}
        </fieldset>
      )}

      <div className={styles.actions}>
        <ButtonLink href={`/lists/${list.id}`} variant="ghost">
          Cancelar
        </ButtonLink>
        <Button type="submit" disabled={pending}>
          {editing ? (pending ? "Guardando…" : "Guardar cambios") : pending ? "Creando tarea…" : "Crear tarea"}
        </Button>
      </div>
    </form>
  );
}
