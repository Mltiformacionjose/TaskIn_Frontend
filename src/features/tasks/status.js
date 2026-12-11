/** @import { PillTone } from "@/components/ui/pill" */
/** @import { TaskStatus } from "@/types/api" */

/**
 * Texto y color de cada estado. El texto siempre acompaña al color.
 *
 * @type {Record<TaskStatus, { label: string; tone: PillTone }>}
 */
export const TASK_STATUS = {
  todo: { label: "Por hacer", tone: "info" },
  in_progress: { label: "En progreso", tone: "progress" },
  done: { label: "Hecha", tone: "success" },
};

/**
 * Orden en que se ofrecen los estados en filtros y selectores.
 *
 * @type {TaskStatus[]}
 */
export const STATUS_ORDER = ["todo", "in_progress", "done"];
