import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { plannedModules } from "@/components/admin/modules";
import { requirePermission } from "@/lib/server/studio/access";
import { ROLES, type RoleKey } from "@/lib/studio/access";

export const metadata: Metadata = { title: "Dashboard" };

const isRoleKey = (key: string): key is RoleKey => Object.hasOwn(ROLES, key);

export default async function DashboardPage() {
  const access = await requirePermission("dashboard.view");
  const modules = plannedModules(access.permissions);

  return (
    <AdminShell access={access} current="/admin/dashboard">
      <h1 className="text-display-md break-words">Welcome, {access.name}</h1>

      <section aria-labelledby="role-heading" className="mt-12">
        <h2 id="role-heading" className="text-display-sm">
          Your {access.roles.size === 1 ? "role" : "roles"}
        </h2>
        <ul className="mt-4 border-t border-line">
          {[...access.roles].sort().map((key) => (
            <li key={key} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
              <span className="font-medium">{isRoleKey(key) ? ROLES[key].name : key}</span>
              {isRoleKey(key) && <span className="text-fg-muted">{ROLES[key].description}</span>}
            </li>
          ))}
        </ul>
      </section>

      {modules.length > 0 && (
        <section aria-labelledby="planned-heading" className="mt-12">
          <h2 id="planned-heading" className="text-display-sm">
            Planned
          </h2>
          <p className="mt-2 text-fg-muted">These aren&rsquo;t built yet. Your role will have access to them.</p>
          <ul className="mt-4 border-t border-line">
            {modules.map(({ name, description }) => (
              <li key={name} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
                <span className="font-medium">{name}</span>
                <span className="text-fg-muted">{description}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </AdminShell>
  );
}
