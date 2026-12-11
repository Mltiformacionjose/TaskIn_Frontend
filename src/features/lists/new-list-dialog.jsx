"use client";

import { useActionState, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { FocusInvalid } from "@/components/ui/focus-invalid";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { LIMITS, hasErrors, validateListCreate } from "@/lib/validation";
/** @import { FieldErrors } from "@/lib/validation" */
import { ApiError, errorMessage } from "@/services/errors";
import { createList } from "@/services/lists";
/** @import { ListCreateInput, ListType, TaskList } from "@/types/api" */
import { DueDateRequiredOption } from "./due-date-option";
import styles from "./new-list-dialog.module.css";

/**
 * @typedef {Object} FormState
 * @property {ListCreateInput} values
 * @property {FieldErrors<ListCreateInput>} errors
 * @property {string} [formError]
 */

/** @type {ListCreateInput} */
const emptyValues = { name: "", description: null, list_type: "personal", due_date_required: false };
/** @type {(keyof ListCreateInput)[]} */
const FIELDS = ["name", "description", "list_type"];

/** @type {{ value: ListType; label: string; hint: string }[]} */
const TYPES = [
  { value: "personal", label: "Personal", hint: "Solo la ves tú." },
  { value: "shared", label: "Compartida", hint: "Podrás invitar a otras personas desde el detalle de la lista." },
];

/** @param {{ onCreated: (list: TaskList) => void; onCancel: () => void }} props */
function ListForm({ onCreated, onCancel }) {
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
        list_type: formData.get("list_type") === "shared" ? "shared" : "personal",
        due_date_required: formData.get("due_date_required") === "on",
      };
      const errors = validateListCreate(values);
      if (hasErrors(errors)) return { values, errors };
      try {
        onCreated(await createList(values));
        return { values: emptyValues, errors: {} };
      } catch (error) {
        const field = error instanceof ApiError ? FIELDS.find((f) => error.fields.includes(f)) : undefined;
        if (field) return { values, errors: { [field]: errorMessage(error) } };
        return { values, errors: {}, formError: errorMessage(error) };
      }
    },
    { values: emptyValues, errors: {} },
  );

  return (
    <form action={formAction} noValidate>
      <FocusInvalid errors={state.errors} />
      {state.formError && <Alert>{state.formError}</Alert>}
      <TextField
        label="Nombre *"
        name="name"
        placeholder="Ej. Casa, Trabajo, Viaje…"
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
        placeholder="¿Para qué es esta lista?"
        maxLength={LIMITS.listDescriptionMax}
        defaultValue={state.values.description ?? ""}
        error={state.errors.description}
      />
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Tipo de lista</legend>
        <div className={styles.types}>
          {TYPES.map((type) => (
            <label key={type.value} className={styles.type}>
              <input
                type="radio"
                name="list_type"
                value={type.value}
                defaultChecked={state.values.list_type === type.value}
                className="sr-only"
              />
              <span
                className={styles.typeCard}
              >
                <strong className={styles.typeTitle}>{type.label}</strong>
                <small className={styles.typeHint}>{type.hint}</small>
              </span>
            </label>
          ))}
        </div>
        {state.errors.list_type && (
          <p role="alert" className={styles.error}>
            {state.errors.list_type}
          </p>
        )}
      </fieldset>
      <DueDateRequiredOption defaultChecked={Boolean(state.values.due_date_required)} />
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Creando lista…" : "Crear lista"}
        </Button>
      </div>
    </form>
  );
}

/**
 * Botón «Nueva lista» y su formulario en un diálogo modal (RF-08, RF-09).
 * El prototipo no dibuja este formulario: los campos salen del modelo de datos
 * (nombre, descripción y tipo). Usa `<dialog>` nativo: Escape lo cierra y el
 * foco vuelve al botón.
 *
 * @param {{ onCreated: (list: TaskList) => void }} props
 */
export function NewListDialog({ onCreated }) {
  const dialogRef = useRef(/** @type {HTMLDialogElement | null} */ (null));
  // Cambiar la clave vacía el formulario cada vez que se abre.
  const [formKey, setFormKey] = useState(0);

  const open = () => {
    setFormKey((k) => k + 1);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  return (
    <>
      <Button onClick={open}><span aria-hidden="true">＋</span> Nueva lista</Button>
      <dialog
        ref={dialogRef}
        aria-labelledby="new-list-title"
        className={styles.dialog}
      >
        <h2 id="new-list-title" className={styles.title}>
          Nueva lista
        </h2>
        <p className={styles.description}>Crea un espacio para organizar tus tareas.</p>
        <ListForm
          key={formKey}
          onCancel={close}
          onCreated={(list) => {
            close();
            onCreated(list);
          }}
        />
      </dialog>
    </>
  );
}
