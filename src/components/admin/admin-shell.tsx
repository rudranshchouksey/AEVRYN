import Link from "next/link";
import { LogoutForm } from "@/components/admin/logout-form";
import { plannedModules } from "@/components/admin/modules";
import { ThemedLogo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/cn";
import type { StudioAccess } from "@/lib/server/studio/access";
import type { PermissionKey } from "@/lib/studio/access";

const links = [
  { name: "Dashboard", href: "/admin/dashboard", permission: "dashboard.view" },
  { name: "Clients", href: "/admin/clients", permission: "clients.view" },
  { name: "Partners", href: "/admin/partners", permission: "partners.view" },
  { name: "Creators", href: "/admin/creators", permission: "creators.view" },
  { name: "Projects", href: "/admin/projects", permission: "projects.view" },
  { name: "Tasks", href: "/admin/tasks", permission: "tasks.view" },
  { name: "My tasks", href: "/admin/tasks/mine", permission: "tasks.view" },
  { name: "Team", href: "/admin/users", permission: "users.view" },
  { name: "Finance", href: "/admin/finance", permission: "finance.view" },
  { name: "Invoices", href: "/admin/finance/invoices", permission: "invoices.view" },
  { name: "Expenses", href: "/admin/finance/expenses", permission: "expenses.view" },
  { name: "Reports", href: "/admin/finance/reports", permission: "reports.view" },
] as const satisfies { name: string; href: string; permission: PermissionKey }[];

/**
 * The frame around signed-in pages: logo, navigation, account and logout. Pass
 * it the access a guard returned; it shows that, and checks nothing itself.
 */
export function AdminShell({ access, current, children }: { access: StudioAccess; current: (typeof links)[number]["href"]; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-50 rounded-pill bg-accent px-5 py-3 text-small font-medium text-accent-fg">
        Skip to content
      </a>

      <header className="flex flex-col gap-4 border-b border-line bg-surface px-gutter py-4 lg:sticky lg:top-0 lg:h-dvh lg:gap-8 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-6 lg:py-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/admin/dashboard" className="inline-flex min-h-11 items-center">
            <ThemedLogo horizontalClassName="h-7" symbolClassName="h-9" />
            <span className="sr-only"> Studio OS</span>
          </Link>
          <ThemeToggle />
        </div>

        <nav aria-label="Studio OS">
          <ul className="flex flex-wrap gap-1 lg:flex-col">
            {links
              .filter(({ permission }) => access.permissions.has(permission))
              .map(({ name, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={href === current ? "page" : undefined}
                    className={cn("flex min-h-11 items-center rounded-md px-3 text-small font-medium", href === current ? "bg-fg text-canvas" : "hover:text-link")}
                  >
                    {name}
                  </Link>
                </li>
              ))}
            {/* Small screens skip these: the dashboard lists them too. */}
            {plannedModules(access.permissions).map(({ name }) => (
              <li key={name} className="hidden min-h-11 items-center justify-between gap-3 px-3 text-small text-fg-muted lg:flex">
                {name}
                <span>Planned</span>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-between gap-4 lg:mt-auto lg:flex-col lg:items-stretch">
          <div className="min-w-0 text-small">
            <p className="truncate font-medium">{access.name}</p>
            <p className="truncate text-fg-muted">{access.email}</p>
          </div>
          <LogoutForm />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="min-w-0 px-gutter py-10 outline-none lg:py-16">
        <div className="max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
