/**
 * AEVRYN Studio OS roles and permissions: the approved starting set, and the
 * rules for who may manage whom. Pure definitions, with no database access.
 *
 * The database is seeded from PERMISSIONS and ROLES. After that, a person's
 * permissions are read from the database on every request, never from here.
 */

export const PERMISSIONS = {
  "dashboard.view": "See the dashboard",
  "users.view": "See team members",
  "users.invite": "Invite team members",
  "users.manage": "Assign roles, activate or deactivate accounts, and revoke sessions",
  "roles.view": "See roles and their permissions",
  "roles.manage": "Change what a role can do",
  "clients.view": "See clients, their contacts and notes",
  "clients.manage": "Add and change clients, contacts and notes",
  "projects.view": "See the projects you're part of",
  "projects.view_all": "See every project",
  "projects.manage": "Add and change projects",
  "tasks.view": "See tasks in those projects, and update the status of your own",
  "tasks.manage": "Add, change and assign tasks",
  "partners.view": "See partners and how they work with AEVRYN",
  "partners.manage": "Add and change partners",
  "creators.view": "See creators and their contact details",
  "creators.manage": "Add and change creators, and see internal notes about them",
  "finance.view": "See the finance overview and each project's money",
  "budgets.manage": "Set project budgets",
  "invoices.view": "See invoices and their payments",
  "invoices.manage": "Write, issue and cancel invoices",
  "payments.record": "Record and void payments received",
  "expenses.view": "See expenses",
  "expenses.manage": "Add and change expenses",
  "reports.view": "See financial reports",
  "content.manage": "Manage website content",
  "audit_logs.view": "See the activity log",
  "settings.view": "See company settings",
  "settings.manage": "Change company settings",
} as const;

export type PermissionKey = keyof typeof PERMISSIONS;

const allPermissions = Object.keys(PERMISSIONS) as PermissionKey[];

export const ROLES = {
  super_admin: {
    name: "Super Admin",
    description: "Full access, including what each role can do",
    permissions: allPermissions,
  },
  founder: {
    name: "Founder",
    description: "Everything except changing what a role can do",
    permissions: allPermissions.filter((p) => p !== "roles.manage"),
  },
  project_manager: {
    name: "Project Manager",
    description: "Manages clients, partners, creators, projects and tasks, and sees the team",
    permissions: ["dashboard.view", "users.view", "clients.view", "clients.manage", "projects.view", "projects.view_all", "projects.manage", "tasks.view", "tasks.manage", "partners.view", "partners.manage", "creators.view", "creators.manage"],
  },
  team_member: {
    name: "Team Member",
    description: "Works on the projects they're part of",
    permissions: ["dashboard.view", "projects.view", "tasks.view"],
  },
  content_manager: {
    name: "Content Manager",
    description: "Manages website content, sees creators, and works on the projects they're part of",
    permissions: ["dashboard.view", "projects.view", "tasks.view", "creators.view", "content.manage"],
  },
  finance_manager: {
    name: "Finance Manager",
    description: "Manages invoices, payments, expenses and budgets, and sees clients, partners, creators, projects and tasks",
    permissions: ["dashboard.view", "clients.view", "projects.view", "projects.view_all", "tasks.view", "partners.view", "creators.view", "finance.view", "budgets.manage", "invoices.view", "invoices.manage", "payments.record", "expenses.view", "expenses.manage", "reports.view"],
  },
} as const satisfies Record<string, { name: string; description: string; permissions: readonly PermissionKey[] }>;

export type RoleKey = keyof typeof ROLES;

/** Only a Super Admin may grant these roles, or touch an account that holds one. */
const PROTECTED_ROLES: ReadonlySet<string> = new Set<RoleKey>(["super_admin", "founder"]);

/** Someone's current access, read from the database inside the same transaction as the change. */
export type Access = {
  userId: string;
  roles: ReadonlySet<string>;
  permissions: ReadonlySet<string>;
};

const isSuperAdmin = (access: Access) => access.roles.has("super_admin");

/**
 * May `actor` change this account in any way: roles, status, sessions, email
 * or password reset? Nobody may use these controls on their own account.
 * Callers must also refuse to remove the last active Super Admin.
 */
export function canManageAccount(actor: Access, target: Pick<Access, "userId" | "roles">): boolean {
  if (!actor.permissions.has("users.manage") || actor.userId === target.userId) return false;
  return isSuperAdmin(actor) || ![...target.roles].some((role) => PROTECTED_ROLES.has(role));
}

/**
 * May `actor` hand out this role? Used for both role changes and invitations;
 * callers also check `canManageAccount` or `users.invite`. Nobody can grant a
 * role containing a permission they don't hold.
 */
export function canGrantRole(actor: Access, role: { key: string; permissions: Iterable<string> }): boolean {
  if (PROTECTED_ROLES.has(role.key) && !isSuperAdmin(actor)) return false;
  return [...role.permissions].every((permission) => actor.permissions.has(permission));
}

/** May `actor` change what this role can do? The Super Admin role itself is fixed. */
export function canEditRole(actor: Access, roleKey: string): boolean {
  return isSuperAdmin(actor) && actor.permissions.has("roles.manage") && roleKey !== "super_admin";
}
