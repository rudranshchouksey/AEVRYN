import type { PermissionKey } from "@/lib/studio/access";

/** Studio OS areas that don't exist yet. Move one into the shell's links when its page is built. */
const planned: { name: string; description: string; permission: PermissionKey }[] = [
  { name: "Team", description: "Team members, their roles and invitations", permission: "users.view" },
  { name: "Clients", description: "The people and companies you work with", permission: "clients.view" },
  { name: "Projects", description: "Current and past work", permission: "projects.view" },
  { name: "Website content", description: "What appears on the public site", permission: "content.manage" },
  { name: "Activity log", description: "Logins and account changes", permission: "audit_logs.view" },
  { name: "Settings", description: "Company details", permission: "settings.view" },
];

export const plannedModules = (permissions: ReadonlySet<string>) => planned.filter(({ permission }) => permissions.has(permission));
