/**
 * Projects and tasks: labels, limits, lifecycles and list options shared by the
 * pages and the server. Pure definitions, with no database access. The keys
 * match the enums in prisma/schema.prisma.
 */

export const PROJECT_STATUSES = { PLANNING: "Planning", NOT_STARTED: "Not started", IN_PROGRESS: "In progress", ON_HOLD: "On hold", COMPLETED: "Completed", CANCELLED: "Cancelled" } as const;
export const TASK_STATUSES = { TODO: "To do", IN_PROGRESS: "In progress", IN_REVIEW: "In review", BLOCKED: "Blocked", COMPLETED: "Completed" } as const;
export const PRIORITIES = { LOW: "Low", MEDIUM: "Medium", HIGH: "High", URGENT: "Urgent" } as const;

export type ProjectStatus = keyof typeof PROJECT_STATUSES;
export type TaskStatus = keyof typeof TASK_STATUSES;
export type Priority = keyof typeof PRIORITIES;

/** Where each status can go next. Completed and cancelled projects can be reopened. */
export const PROJECT_STEPS: Record<ProjectStatus, readonly ProjectStatus[]> = {
  PLANNING: ["NOT_STARTED", "IN_PROGRESS", "ON_HOLD", "CANCELLED"],
  NOT_STARTED: ["PLANNING", "IN_PROGRESS", "ON_HOLD", "CANCELLED"],
  IN_PROGRESS: ["ON_HOLD", "COMPLETED", "CANCELLED"],
  ON_HOLD: ["PLANNING", "NOT_STARTED", "IN_PROGRESS", "CANCELLED"],
  COMPLETED: ["IN_PROGRESS"],
  CANCELLED: ["PLANNING"],
};
export const TASK_STEPS: Record<TaskStatus, readonly TaskStatus[]> = {
  TODO: ["IN_PROGRESS", "BLOCKED", "COMPLETED"],
  IN_PROGRESS: ["TODO", "IN_REVIEW", "BLOCKED", "COMPLETED"],
  IN_REVIEW: ["IN_PROGRESS", "BLOCKED", "COMPLETED"],
  BLOCKED: ["TODO", "IN_PROGRESS"],
  COMPLETED: ["TODO", "IN_PROGRESS"],
};
export const FIRST_PROJECT_STATUSES: readonly ProjectStatus[] = ["PLANNING", "NOT_STARTED", "IN_PROGRESS"];
export const FIRST_TASK_STATUSES: readonly TaskStatus[] = ["TODO", "IN_PROGRESS", "BLOCKED"];

/** Labels for some of the statuses, in their usual order. */
export const pick = <K extends string>(labels: Record<K, string>, keys: readonly K[]) =>
  Object.fromEntries((Object.keys(labels) as K[]).filter((key) => keys.includes(key)).map((key) => [key, labels[key]])) as Partial<Record<K, string>> as Record<string, string>;

/** Work on a closed project has stopped: its tasks can't change and never count as overdue. */
export const isClosed = (status: ProjectStatus) => status === "COMPLETED" || status === "CANCELLED";

export const LIMITS = { name: 160, title: 200, description: 4000, search: 100, members: 50 } as const;
export const PER_PAGE = 25;

export const reference = (number: number) => `PRJ-${String(number).padStart(4, "0")}`;

/** Decides when a day ends, and so when work is overdue: the same moment for everyone, wherever they are. */
export const BUSINESS_TIME_ZONE = "Asia/Kolkata";

// Swedish dates are written YYYY-MM-DD.
const businessDay = new Intl.DateTimeFormat("sv-SE", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: BUSINESS_TIME_ZONE });

/** Today's date in the business time zone. */
export const today = () => businessDay.format(new Date());
export const addDays = (day: string, days: number) => new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** Completed tasks out of all tasks, rounded down so that 100% always means finished. Null without tasks. */
export const percentDone = (completed: number, total: number) => (total > 0 ? Math.floor((completed / total) * 100) : null);

export const PROJECT_SORTS = { updated: "Recently updated", target: "Target date", priority: "Priority", name: "Name, A to Z", newest: "Newest first" } as const;
export const TASK_SORTS = { due: "Due date", priority: "Priority", updated: "Recently updated" } as const;

/** "open" means not completed, in a project that is still going. */
export const TASK_VIEWS = { open: "Open", any: "Any", ...TASK_STATUSES } as const;
export const DUE_FILTERS = { overdue: "Overdue", week: "Next 7 days" } as const;

/** What a list shows. An empty string means "any". */
export type ProjectCriteria = { search: string; status: ProjectStatus | ""; priority: Priority | ""; client: string; owner: string; archived: boolean; sort: keyof typeof PROJECT_SORTS; page: number };
export type TaskCriteria = {
  search: string;
  project: string;
  status: keyof typeof TASK_VIEWS;
  priority: Priority | "";
  /** A person's id, or "none". */
  assignee: string;
  due: keyof typeof DUE_FILTERS | "";
  archived: boolean;
  sort: keyof typeof TASK_SORTS;
  page: number;
};

export const emptyProjectCriteria: ProjectCriteria = { search: "", status: "", priority: "", client: "", owner: "", archived: false, sort: "updated", page: 1 };
export const emptyTaskCriteria: TaskCriteria = { search: "", project: "", status: "open", priority: "", assignee: "", due: "", archived: false, sort: "due", page: 1 };

/** Form and address values: booleans become "yes" or nothing. */
export const toText = (value: string | number | boolean) => (typeof value === "boolean" ? (value ? "yes" : "") : String(value));

/** The address for a list. The search text is left out on purpose: addresses end up in logs and browser history. */
export function listPath<C extends Record<string, string | number | boolean>>(path: string, criteria: C, defaults: C): string {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(criteria)) if (name !== "search" && value !== defaults[name]) query.set(name, toText(value));
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}
export const projectListPath = (criteria: ProjectCriteria) => listPath("/admin/projects", criteria, emptyProjectCriteria);
export const taskListPath = (criteria: TaskCriteria) => listPath("/admin/tasks", criteria, emptyTaskCriteria);
