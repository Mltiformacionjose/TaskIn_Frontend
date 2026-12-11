/**
 * Validaciones de formulario.
 *
 * Solo son ayuda de usabilidad: la validación que cuenta es la del backend y
 * las restricciones de la base de datos. Los límites copian el modelo v0.6
 * (NEX-DOC-005, definitivo) para que el usuario vea el error antes de enviar.
 */

/** @import { ListCreateInput, LoginInput, RegisterInput, TaskCreateInput } from "@/types/api" */

/**
 * Errores por campo: nombre del campo → mensaje para el usuario.
 *
 * @template T
 * @typedef {Partial<Record<keyof T, string>>} FieldErrors
 */

export const LIMITS = /** @type {const} */ ({
  usernameMax: 50, // users.username varchar(50)
  emailMax: 255, // users.email varchar(255)
  passwordMin: 8, // propuesta de NEX-DOC-007 (RN-01, CA-01)
  passwordMax: 128, // límite de la API (app/schemas/accounts.py)
  taskTitleMax: 150, // tasks.title varchar(150)
  taskDescriptionMax: 2000, // límite de la API (P-32); la columna es text
  listNameMax: 150, // task_lists.name varchar(150)
  listDescriptionMax: 500, // task_lists.description varchar(500)
});

// Comprobación sencilla de forma; la verificación real la hace el backend.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * @param {string} email
 * @returns {string | undefined}
 */
function validateEmail(email) {
  if (!email) return "Introduce tu correo electrónico.";
  if (email.length > LIMITS.emailMax) return `El correo no puede superar ${LIMITS.emailMax} caracteres.`;
  if (!EMAIL_PATTERN.test(email)) return "Introduce un correo electrónico válido.";
}

/**
 * @param {RegisterInput} input
 * @returns {FieldErrors<RegisterInput>}
 */
export function validateRegister(input) {
  /** @type {FieldErrors<RegisterInput>} */
  const errors = {};
  const username = input.username.trim();
  if (!username) errors.username = "Introduce un nombre de usuario.";
  else if (username.length > LIMITS.usernameMax)
    errors.username = `El nombre de usuario no puede superar ${LIMITS.usernameMax} caracteres.`;

  const email = validateEmail(input.email.trim());
  if (email) errors.email = email;

  if (input.password.length < LIMITS.passwordMin)
    errors.password = `La contraseña debe tener al menos ${LIMITS.passwordMin} caracteres.`;
  return errors;
}

/**
 * Perfil (RF-05): mismas reglas que el registro para el usuario y el correo.
 *
 * @param {{ username: string; email: string }} input
 * @returns {FieldErrors<{ username: string; email: string }>}
 */
export function validateProfile(input) {
  const all = validateRegister({ ...input, password: "x".repeat(LIMITS.passwordMin) });
  /** @type {FieldErrors<{ username: string; email: string }>} */
  const errors = {};
  if (all.username) errors.username = all.username;
  if (all.email) errors.email = all.email;
  return errors;
}

/**
 * @param {LoginInput} input
 * @returns {FieldErrors<LoginInput>}
 */
export function validateLogin(input) {
  /** @type {FieldErrors<LoginInput>} */
  const errors = {};
  const email = validateEmail(input.email.trim());
  if (email) errors.email = email;
  if (!input.password) errors.password = "Introduce tu contraseña.";
  return errors;
}

/**
 * @param {TaskCreateInput} input
 * @returns {FieldErrors<TaskCreateInput>}
 */
export function validateTaskCreate(input) {
  /** @type {FieldErrors<TaskCreateInput>} */
  const errors = {};
  const title = input.title.trim();
  if (!title) errors.title = "El título es obligatorio.";
  else if (title.length > LIMITS.taskTitleMax)
    errors.title = `El título no puede superar ${LIMITS.taskTitleMax} caracteres.`;

  if (input.description && input.description.trim().length > LIMITS.taskDescriptionMax)
    errors.description = `La descripción no puede superar ${LIMITS.taskDescriptionMax} caracteres.`;

  if (input.due_date && !DATE_PATTERN.test(input.due_date))
    errors.due_date = "Introduce una fecha válida.";
  return errors;
}

/**
 * Contraseña nueva (registro y recuperación): de 12 a 128 caracteres.
 *
 * @param {string} password
 * @returns {string | undefined}
 */
export function validateNewPassword(password) {
  if (password.length < LIMITS.passwordMin) return `La contraseña debe tener al menos ${LIMITS.passwordMin} caracteres.`;
  if (password.length > LIMITS.passwordMax) return `La contraseña no puede superar ${LIMITS.passwordMax} caracteres.`;
}

/**
 * @param {ListCreateInput} input
 * @returns {FieldErrors<ListCreateInput>}
 */
export function validateListCreate(input) {
  /** @type {FieldErrors<ListCreateInput>} */
  const errors = {};
  const name = input.name.trim();
  if (!name) errors.name = "El nombre de la lista es obligatorio.";
  else if (name.length > LIMITS.listNameMax)
    errors.name = `El nombre no puede superar ${LIMITS.listNameMax} caracteres.`;

  if (input.description && input.description.trim().length > LIMITS.listDescriptionMax)
    errors.description = `La descripción no puede superar ${LIMITS.listDescriptionMax} caracteres.`;

  if (input.list_type !== "personal" && input.list_type !== "shared") errors.list_type = "Elige el tipo de lista.";
  return errors;
}

/**
 * @param {object} errors
 * @returns {boolean}
 */
export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
