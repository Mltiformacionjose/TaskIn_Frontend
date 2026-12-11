import styles from "./due-date-option.module.css";

/**
 * Casilla «Exigir fecha límite» de los diálogos de lista (RF-28). Envía
 * `due_date_required=on` en el formulario cuando está marcada.
 *
 * @param {{ defaultChecked: boolean }} props
 */
export function DueDateRequiredOption({ defaultChecked }) {
  return (
    <label className={styles.option}>
      <input
        type="checkbox"
        name="due_date_required"
        defaultChecked={defaultChecked}
        className={styles.checkbox}
      />
      <span>
        <strong className={styles.title}>Exigir fecha límite</strong>
        <small className={styles.hint}>
          Cada tarea nueva, y cada una que se edite, tendrá que llevar fecha. Las que ya existen sin fecha no cambian.
        </small>
      </span>
    </label>
  );
}
