/** @import { LoginInput, PasswordChangeInput, PasswordResetConfirmInput, ProfileUpdateInput, RegisterInput, Settings, User } from "@/types/api" */
import { request } from "./http";

/**
 * POST /auth/register — RF-01. Crea la cuenta; no inicia sesión.
 *
 * @param {RegisterInput} input
 * @returns {Promise<User>}
 */
export function register(input) {
  return request("/auth/register", { method: "POST", body: input });
}

/**
 * POST /auth/login — RF-02. El backend responde con la cookie de sesión.
 *
 * @param {LoginInput} input
 * @returns {Promise<User>}
 */
export function login(input) {
  return request("/auth/login", { method: "POST", body: input });
}

/**
 * POST /auth/logout — RF-02.
 *
 * @returns {Promise<void>}
 */
export function logout() {
  return request("/auth/logout", { method: "POST" });
}

/**
 * POST /auth/password-reset/request — RF-03.
 * Responde igual exista o no la cuenta (no revela qué correos están registrados).
 *
 * @param {string} email
 * @returns {Promise<void>}
 */
export function requestPasswordReset(email) {
  return request("/auth/password-reset/request", { method: "POST", body: { email } });
}

/**
 * POST /auth/password-reset/confirm — RF-03. Cierra todas las sesiones de la cuenta.
 *
 * @param {PasswordResetConfirmInput} input
 * @returns {Promise<void>}
 */
export function confirmPasswordReset(input) {
  return request("/auth/password-reset/confirm", { method: "POST", body: input });
}

/**
 * GET /me — usuario de la sesión actual (401 si no hay sesión).
 *
 * @returns {Promise<User>}
 */
export function getCurrentUser() {
  return request("/me");
}

/**
 * PATCH /me — RF-05: nombre de usuario o correo (el correo exige la contraseña actual).
 *
 * @param {ProfileUpdateInput} input
 * @returns {Promise<User>}
 */
export function updateProfile(input) {
  return request("/me", { method: "PATCH", body: input });
}

/**
 * POST /me/password — RF-05: cierra las demás sesiones; la actual sigue abierta.
 *
 * @param {PasswordChangeInput} input
 * @returns {Promise<void>}
 */
export function changePassword(input) {
  return request("/me/password", { method: "POST", body: input });
}

/**
 * POST /auth/verify-email — RF-06: confirma el correo con el enlace (no hace falta sesión).
 *
 * @param {string} token
 * @returns {Promise<void>}
 */
export function verifyEmail(token) {
  return request("/auth/verify-email", { method: "POST", body: { token } });
}

/**
 * POST /me/verify-email — RF-06: envía otro enlace (5 por hora; 409 si ya está verificado).
 *
 * @returns {Promise<void>}
 */
export function resendVerification() {
  return request("/me/verify-email", { method: "POST" });
}

/**
 * GET /me/settings — RF-36.
 *
 * @returns {Promise<Settings>}
 */
export function getSettings() {
  return request("/me/settings");
}

/**
 * POST /me/delete — RF-07: elimina la cuenta (409 `owns_shared_lists` si aún tiene listas compartidas).
 *
 * @param {string} currentPassword
 * @returns {Promise<void>}
 */
export function deleteAccount(currentPassword) {
  return request("/me/delete", { method: "POST", body: { current_password: currentPassword } });
}

/**
 * PATCH /me/settings — RF-36 y RF-27: solo cambian los campos enviados.
 *
 * @param {Partial<Settings>} input
 * @returns {Promise<Settings>}
 */
export function updateSettings(input) {
  return request("/me/settings", { method: "PATCH", body: input });
}
