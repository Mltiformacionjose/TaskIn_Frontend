"use client";

import { useActionState, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { FocusInvalid } from "@/components/ui/focus-invalid";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { LIMITS, hasErrors, validateListCreate } from "@/lib/validation";
/** @import { FieldErrors } from "@/lib/validation" */
import { ApiError, errorMessage } from "@/services/errors";
import { updateList } from "@/services/lists";
/** @import { ListCreateInput, TaskList } from "@/types/api" */
import { DueDateRequiredOption } from "./due-date-option";
import styles from "./edit-list-dialog.module.css";

/**
 * @typedef {Object} FormState
 * @property {ListCreateInput} values
 * @property {FieldErrors<ListCreateInput>} errors
 * @property {string} [formError]
 */

/** @type {(keyof ListCreateInput)[]} */
const FIELDS = ["name", "description", "list_type"];

/** @param {{ list: TaskList; onSaved: (list: TaskList) => void; onCancel: () => void }} props */
function EditListForm({ list, onSaved, onCancel }) {
  // RF-16: una lista personal (que no sea «Mis tareas») puede pasar a compartida; no al revés.
  const canShare = list.list_type === "personal" && !list.is_default;
  /** @type {ListCreateInput} */
  const initial = {
    name: list.name,
    description: list.description,
    list_type: list.list_type,
    due_date_required: list.due_date_required,
  };

  const [state, formAction, pending] = useActionState(
    /**
     * @param {FormState} _prev
     * @param {FormData} formData
     * @returns {Promise<FormState>}
     */
    async (_prev, formData) => {
      /** @type {ListCreateInput} */
      const values = {
        name: String(formData.get("name") ?? ""),
        description: String(formData.get("description") ?? "") || null,
        list_type: canShare && formData.get("make_shared") === "on" ? "shared" : list.list_type,
        due_date_required: formData.get("due_date_required") === "on",
      };
      const errors = validateListCreate(values);
      if (hasErrors(errors)) return { values, errors };
      try {
        const { list_type, ...rest } = values;
        const changes = list_type === list.list_type ? rest : values;
        onSaved(await updateList(list.id, changes));
        return { values, errors: {} };
      } catch (error) {
        const field = error instanceof ApiError ? FIELDS.find((f) => error.fields.includes(f)) : undefined;
        if (field) return { values, errors: { [field]: errorMessage(error) } };
        return { values, errors: {}, formError: errorMessage(error) };
      }
    },
    { values: initial, errors: {} },
  );

  return (
    <form action={formAction} noValidate>
      <FocusInvalid errors={state.errors} />
      {state.formError && <Alert>{state.formError}</Alert>}
      <TextField
        label="Nombre *"
        name="name"
        maxLength={LIMITS.listNameMax}
        defaultValue={state.values.name}
        error={state.errors.name}
        required
        autoFocus
      />
      <TextAreaField
        label="Descripción"
        optional
        name="description"
        maxLength={LIMITS.listDescriptionMax}
        defaultValue={state.values.description ?? ""}
        error={state.errors.description}
      />
      {canShare && (
        <label className={styles.option}>
          <input
            type="checkbox"
            name="make_shared"
            defaultChecked={state.values.list_type === "shared"}
            className={styles.checkbox}
          />
          <span>
            <strong className={styles.optionTitle}>Convertir en lista compartida</strong>
            <small className={styles.optionHint}>
              Podrás invitar a otras personas. Una lista compartida no puede volver a ser personal.
            </small>
          </span>
        </label>
      )}
      {state.errors.list_type && (
        <p role="alert" className={styles.error}>
          {state.errors.list_type}
        </p>
      )}
      <DueDateRequiredOption defaultChecked={Boolean(state.values.due_date_required)} />
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}

/**
 * Botón «Editar lista» y su diálogo (RF-16, RF-28). Solo lo ve el propietario:
 * nombre, descripción, exigir fecha límite y, en una lista personal,
 * convertirla en compartida.
 *
 * @param {{ list: TaskList; onSaved: (list: TaskList) => void }} props
 */
export function EditListDialog({ list, onSaved }) {
  const dialogRef = useRef(/** @type {HTMLDialogElement | null} */ (null));
  const [formKey, setFormKey] = useState(0);

  const open = () => {
    setFormKey((k) => k + 1);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  return (
    <>
      <Button variant="secondary" onClick={open}>
        Editar lista
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby="edit-list-title"
        className={styles.dialog}
      >
        <h2 id="edit-list-title" className={styles.title}>
          Editar lista
        </h2>
        <p className={styles.description}>Cambia el nombre, la descripción, el tipo o si exige fecha límite.</p>
        <EditListForm
          key={formKey}
          list={list}
          onCancel={close}
          onSaved={(saved) => {
            close();
            onSaved(saved);
          }}
        />
      </dialog>
    </>
  );
}
