import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { LocalTime } from "@/components/admin/local-time";
import { RecordLink } from "@/components/admin/record-link";
import { TeamInvitations } from "@/components/admin/team-invitations";
import { TeamMemberControls } from "@/components/admin/team-member-controls";
import { requirePermission } from "@/lib/server/studio/access";
import { listTeam } from "@/lib/server/studio/accounts";
import { listInvitations } from "@/lib/server/studio/invitations";
import { listTeamDetails } from "@/lib/server/studio/team";
import { canGrantRole, canManageAccount, ROLES, type RoleKey } from "@/lib/studio/access";

export const metadata: Metadata = { title: "Team" };

const roleName = (key: string) => (Object.hasOwn(ROLES, key) ? ROLES[key as RoleKey].name : key);

export default async function TeamPage() {
  const access = await requirePermission("users.view");
  const [team, { profiles, openTasks }, invitations] = await Promise.all([listTeam(), listTeamDetails(access), access.permissions.has("users.invite") ? listInvitations(access) : null]);

  // These only decide what to show. The server checks every change again.
  const managesUsers = access.permissions.has("users.manage");
  const roleOptions = Object.entries(ROLES)
    .filter(([key, { permissions }]) => canGrantRole(access, { key, permissions }))
    .map(([key, { name }]) => ({ key, name }));

  return (
    <AdminShell access={access} current="/admin/users">
      <h1 className="text-display-md">Team</h1>
      <p className="mt-2 text-fg-muted">
        {team.length} {team.length === 1 ? "person has" : "people have"} a Studio OS account.
      </p>

      <ul className="mt-8 border-t border-line">
        {team.map((member) => {
          const isSelf = member.id === access.userId;
          const profile = profiles.get(member.id);
          const canManage = canManageAccount(access, { userId: member.id, roles: new Set(member.roles) });
          return (
            <li key={member.id} className="border-b border-line py-6">
              <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:gap-8">
                <div className="min-w-0">
                  <h2 className="font-sans text-body font-medium break-words">
                    <RecordLink href={`/admin/users/${member.id}`}>{member.name}</RecordLink>
                    {isSelf && <span className="font-normal text-fg-muted"> (you)</span>}
                  </h2>
                  <p className="text-small break-all text-fg-muted">{member.email}</p>
                  <p className="mt-1 text-small break-words">
                    {[profile?.jobTitle, profile?.department, `${openTasks.get(member.id) ?? 0} open tasks`].filter(Boolean).join(", ")}
                  </p>
                </div>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-small sm:grid-cols-[9rem_7rem_11rem]">
                  <div>
                    <dt className="text-fg-muted">Role</dt>
                    <dd>{member.roles.map(roleName).sort().join(", ") || "None"}</dd>
                  </div>
                  <div>
                    <dt className="text-fg-muted">Status</dt>
                    <dd className={member.active ? undefined : "font-medium"}>{member.active ? "Active" : "Deactivated"}</dd>
                  </div>
                  <div>
                    <dt className="text-fg-muted">Last login</dt>
                    <dd>{member.lastLoginAt ? <LocalTime iso={member.lastLoginAt.toISOString()} /> : "Never"}</dd>
                  </div>
                </dl>
              </div>

              {canManage ? (
                <TeamMemberControls id={member.id} name={member.name} active={member.active} role={member.roles.length === 1 ? member.roles[0] : ""} roleOptions={roleOptions} />
              ) : (
                managesUsers && (
                  <p className="mt-4 text-small text-fg-muted">{isSelf ? "You can't change your own account." : "Only a Super Admin can change this account."}</p>
                )
              )}
            </li>
          );
        })}
      </ul>

      {invitations && <TeamInvitations roleOptions={roleOptions} invitations={invitations.map(({ expiresAt, ...invitation }) => ({ ...invitation, expiresAt: expiresAt.toISOString() }))} />}
    </AdminShell>
  );
}
