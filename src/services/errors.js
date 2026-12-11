/**
 * Error de la API con la estructura propuesta en API_CONTRACT §3:
 * `{ "error": { "code", "message", "fields" } }`.
 * `message` es apto para mostrar al usuario.
 */
export class ApiError extends Error {
  /**
   * @param {number} status
   * @param {string} code
   * @param {string} message
   * @param {string[]} [fields]
   */
  constructor(status, code, message, fields = []) {
    super(message);
    /**
     * Código HTTP; 0 si no hubo respuesta (sin conexión).
     *
     * @readonly
     */
    this.status = status;
    /** @readonly */
    this.code = code;
    /**
     * Campos del formulario a los que se refiere el error.
     *
     * @readonly
     */
    this.fields = fields;
    this.name = "ApiError";
  }
}

/**
 * Mensaje para el usuario a partir de cualquier error capturado.
 *
 * @param {unknown} error
 * @returns {string}
 */
export function errorMessage(error) {
  if (error instanceof ApiError) return error.message;
  return "Ha ocurrido un error inesperado. Inténtalo de nuevo.";
}
