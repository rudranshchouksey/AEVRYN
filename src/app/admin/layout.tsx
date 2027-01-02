import type { Metadata } from "next";
import { ThemeProvider } from "@/components/providers/theme-provider";

export const metadata: Metadata = {
  title: { default: "Studio OS", template: "%s — AEVRYN Studio OS" },
  description: "AEVRYN's internal workspace.",
  robots: { index: false, follow: false },
};

/**
 * Wraps every Studio OS page. It sits outside the (site) group, so the public
 * header and footer never appear here. It is not an access check: Next.js does
 * not re-run layouts on every navigation, so each page calls its own guard.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
