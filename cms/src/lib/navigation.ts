import type { LucideIcon } from "lucide-react";
import { FileText, LayoutDashboard, Mic, PenLine, Users } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

/** The CMS navigation: Dashboard, user (FR-12, FR-46), file (FR-63), dictation (FR-81) and blog (FR-102). */
export const navigation: readonly NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "user", href: "/user", icon: Users },
  { label: "file", href: "/file", icon: FileText },
  { label: "dictation", href: "/dictation", icon: Mic },
  { label: "blog", href: "/blog", icon: PenLine },
];

/** Title shown in the header for a path; falls back to the app name. */
export function titleForPath(pathname: string): string {
  const match = navigation.find(
    (item) => item.href === pathname || (item.href !== "/" && pathname.startsWith(`${item.href}/`)),
  );
  return match?.label ?? "CMS";
}
