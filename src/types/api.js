/**
 * Tipos de los datos que intercambian frontend y backend.
 *
 * Copian las respuestas de la API real (API_CONTRACT v0.8, §4.1 a §4.7). Los
 * nombres van en snake_case porque así los devuelve FastAPI. Si cambia la
 * API, OpenAPI (`/docs` del backend) manda y este archivo se ajusta (ADR-0009).
 */

/** @typedef {number} Id */

/**
 * Valores de `tasks.status` (CHECK ck_tasks_status).
 *
 * @typedef {"todo" | "in_progress" | "done"} TaskStatus
 */

/**
 * Valores de `task_lists.list_type` (CHECK ck_task_lists_type).
 *
 * @typedef {"personal" | "shared"} ListType
 */

/**
 * Perfil público del usuario (nunca incluye la contraseña).
 *
 * @typedef {Object} User
 * @property {Id} id
 * @property {string} username
 * @property {string} email
 * @property {boolean} email_verified RF-06: el correo actual está verificado. No bloquea el acceso.
 */

/**
 * GET /me/settings — interruptor único de avisos (RF-36) y antelación (RF-27).
 *
 * @typedef {Object} Settings
 * @property {boolean} notifications_enabled
 * @property {number} due_soon_days Días con los que una tarea cuenta como «próxima a vencer» (1 a 14; 2 por defecto).
 */

/**
 * @typedef {Object} TaskList
 * @property {Id} id
 * @property {string} name
 * @property {string | null} description
 * @property {ListType} list_type
 * @property {Id} owner_id
 * @property {boolean} is_default Lista personal por defecto «Mis tareas», creada al registrarse (modelo v0.6).
 * @property {boolean} due_date_required RF-28: las tareas nuevas, y las que se editen, necesitan fecha límite.
 */

/**
 * @typedef {Object} ListCounts
 * @property {number} task_count
 * @property {number} done_count
 * @property {number} member_count Propietario más participantes con la invitación aceptada.
 */

/**
 * Lista con el resumen que muestra WF-002 Mis listas (GET /lists).
 *
 * @typedef {TaskList & ListCounts} ListSummary
 */

/**
 * Participante de una lista (incluye al propietario).
 *
 * @typedef {Object} ListMember
 * @property {Id} user_id
 * @property {string} username
 * @property {boolean} is_owner
 */

/**
 * @typedef {Object} Task
 * @property {Id} id
 * @property {Id} list_id
 * @property {string} title
 * @property {string | null} description
 * @property {string | null} due_date Fecha sin hora, `AAAA-MM-DD`.
 * @property {TaskStatus} status
 * @property {Id | null} creator_id null si quien la creó eliminó su cuenta (RF-07).
 * @property {Id[]} assignee_ids Sin duplicados y ordenados.
 * @property {string | null} completed_at
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * Tarea de GET /me/tasks: incluye el nombre de su lista.
 *
 * @typedef {Task & { list_name: string }} MyTask
 */

/**
 * Alcance de GET /me/tasks (panel «Mis tareas» de WF-001).
 *
 * @typedef {"all" | "created" | "assigned"} MyTasksScope
 */

/** @typedef {"pending" | "accepted" | "rejected" | "cancelled" | "removed"} InvitationStatus */

/**
 * @typedef {Object} Invitation
 * @property {Id} id
 * @property {Id} list_id
 * @property {string} list_name
 * @property {string} owner_username
 * @property {Id} invited_user_id
 * @property {string} invited_username
 * @property {InvitationStatus} status
 * @property {string} created_at
 * @property {string | null} responded_at
 */

/** @typedef {"task_assigned" | "task_overdue" | "invitation_received"} NotificationType */

/**
 * @typedef {Object} Notification
 * @property {Id} id
 * @property {NotificationType} notification_type
 * @property {Id | null} task_id
 * @property {string | null} task_title
 * @property {Id | null} invitation_id
 * @property {Id | null} list_id
 * @property {string | null} list_name
 * @property {string} created_at
 * @property {string | null} read_at
 */

/**
 * @typedef {Object} StatusCounts
 * @property {number} todo
 * @property {number} in_progress
 * @property {number} done
 * @property {number} total
 */

/**
 * Tarea resumida de las secciones «Próximas» y «Vencidas» del dashboard.
 *
 * @typedef {Object} DashboardTask
 * @property {Id} id
 * @property {Id} list_id
 * @property {string} list_name
 * @property {string} title
 * @property {string} due_date
 * @property {TaskStatus} status
 */

/**
 * GET /dashboard — RF-37, RF-38.
 *
 * @typedef {Object} Dashboard
 * @property {string} today Fecha del servidor, `AAAA-MM-DD`.
 * @property {StatusCounts} assigned Mis tareas: asignadas a mí y las de mis listas personales.
 * @property {StatusCounts} created Las que he creado en listas de las que soy miembro.
 * @property {DashboardTask[]} upcoming
 * @property {DashboardTask[]} overdue
 */

/**
 * GET /dashboard/stats — RF-39. Semana de lunes a domingo. RF-40: `open`,
 * pendientes al acabar la semana; `actions`, entradas del historial de mis listas.
 *
 * @typedef {Object} WeekStats
 * @property {string} week_start
 * @property {number} created
 * @property {number} completed
 * @property {number} open
 * @property {number} actions
 */

/**
 * RF-40: actividad de una persona en el periodo; sin nombre si eliminó su cuenta.
 *
 * @typedef {Object} ContributorStats
 * @property {Id | null} user_id
 * @property {string | null} username
 * @property {number} actions
 * @property {number} completed
 */

/**
 * @typedef {Object} ListStats
 * @property {Id} list_id
 * @property {string} list_name
 * @property {number} total
 * @property {number} done
 */

/**
 * @typedef {Object} Stats
 * @property {string} start
 * @property {string} end
 * @property {Id | null} list_id
 * @property {number} created
 * @property {number} completed
 * @property {number} on_time Con fecha límite en el periodo: completadas a tiempo / tarde o sin hacer tras vencer.
 * @property {number} late
 * @property {number | null} completion_rate
 * @property {StatusCounts} status
 * @property {WeekStats[]} weeks
 * @property {ListStats[]} by_list
 * @property {ContributorStats[]} contributors
 */

/**
 * @typedef {Object} StatsQuery
 * @property {MyTasksScope} [scope]
 * @property {Id} [list_id]
 * @property {string} [start]
 * @property {string} [end]
 */

/**
 * @typedef {"task_created"
 *   | "task_updated"
 *   | "task_status_changed"
 *   | "task_deleted"
 *   | "task_restored"
 *   | "member_joined"
 *   | "member_left"
 *   | "member_removed"
 *   | "owner_changed"
 *   | "list_updated"
 *   | "list_deleted"
 *   | "list_restored"} ActivityAction
 */

/**
 * GET /lists/{list_id}/activity — RF-31.
 *
 * @typedef {Object} Activity
 * @property {Id} id
 * @property {ActivityAction} action
 * @property {Id | null} actor_id null si esa persona eliminó su cuenta (RF-07).
 * @property {string | null} actor_username
 * @property {Id | null} task_id null si la tarea se borró o está en la papelera (el título queda guardado).
 * @property {string | null} task_title
 * @property {Id | null} target_user_id
 * @property {string | null} target_username
 * @property {TaskStatus | null} detail Estado nuevo en `task_status_changed`.
 * @property {string} created_at
 */

/**
 * GET /trash — RF-18, RF-30. Lo más reciente primero.
 *
 * @typedef {Object} TrashList
 * @property {Id} id
 * @property {string} name
 * @property {ListType} list_type
 * @property {number} task_count Tareas que vuelven con la lista.
 * @property {string} deleted_at
 * @property {string} purge_at Cuándo se borra de forma definitiva.
 */

/**
 * @typedef {Object} TrashTask
 * @property {Id} id
 * @property {string} title
 * @property {Id} list_id
 * @property {string} list_name
 * @property {string} deleted_at
 * @property {string} purge_at
 * @property {Id | null} deleted_by_id
 * @property {string | null} deleted_by_username
 */

/**
 * @typedef {Object} Trash
 * @property {number} retention_days
 * @property {TrashList[]} lists Solo mis listas (solo su propietario las recupera).
 * @property {TrashTask[]} tasks Tareas borradas de las listas de las que soy miembro.
 */

/* ---------- Cuerpos de petición ---------- */

/**
 * POST /auth/register
 *
 * @typedef {Object} RegisterInput
 * @property {string} username
 * @property {string} email
 * @property {string} password
 */

/**
 * POST /auth/login
 *
 * @typedef {Object} LoginInput
 * @property {string} email
 * @property {string} password
 */

/**
 * POST /auth/password-reset/confirm
 *
 * @typedef {Object} PasswordResetConfirmInput
 * @property {string} token
 * @property {string} password
 */

/**
 * POST /lists — RF-08, RF-09. La lista nueva nunca es la lista por defecto.
 *
 * @typedef {Object} ListCreateInput
 * @property {string} name
 * @property {string | null} description
 * @property {ListType} list_type
 * @property {boolean} [due_date_required] RF-28; por defecto, false.
 */

/**
 * PATCH /lists/{list_id} — RF-16, RF-28. Solo el propietario; solo cambian los campos
 * enviados. `list_type` solo admite pasar de «personal» a «shared».
 *
 * @typedef {Partial<ListCreateInput>} ListUpdateInput
 */

/**
 * PATCH /me — RF-05. Cambiar el correo exige `current_password`.
 *
 * @typedef {Object} ProfileUpdateInput
 * @property {string} [username]
 * @property {string} [email]
 * @property {string} [current_password]
 */

/**
 * POST /me/password — RF-05. Cierra las demás sesiones.
 *
 * @typedef {Object} PasswordChangeInput
 * @property {string} current_password
 * @property {string} new_password
 */

/**
 * POST /lists/{list_id}/tasks. El estado inicial lo fija el backend («todo»).
 *
 * @typedef {Object} TaskCreateInput
 * @property {string} title
 * @property {string | null} description
 * @property {string | null} due_date
 * @property {Id[]} assignee_ids
 */

/**
 * @typedef {Object} EditCheck
 * @property {string} [expected_updated_at] RF-29: el `updated_at` que vio el formulario; si la tarea cambió después, 409 `edit_conflict`.
 */

/**
 * PATCH /tasks/{task_id}. Solo cambian los campos enviados; `description` y
 * `due_date` a null se borran; `assignee_ids` sustituye a todos.
 *
 * @typedef {Partial<TaskCreateInput & { status: TaskStatus }> & EditCheck} TaskUpdateInput
 */

/* ---------- Errores ---------- */

/**
 * Estructura de error única de la API (API_CONTRACT §3).
 *
 * @typedef {Object} ApiErrorBody
 * @property {{ code: string; message: string; fields?: string[] }} error
 */

/**
 * GET /search (paleta Ctrl+K, 2026-12-01): hasta 8 listas y 8 tareas de mis listas.
 *
 * @typedef {Object} SearchResult
 * @property {{ id: Id; name: string; list_type: ListType; is_default: boolean }[]} lists
 * @property {{ id: Id; list_id: Id; list_name: string; title: string; due_date: string | null; status: TaskStatus }[]} tasks
 */

export {};
