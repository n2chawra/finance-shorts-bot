import { BarChart3, Globe2, Shapes, ThumbsUp, LayoutGrid, Gauge, Bell, Bot, CalendarDays, Film, GraduationCap, LayoutDashboard, ListOrdered, type LucideIcon, MessageSquarePlus, MonitorPlay, Repeat, Settings, Tv } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; key: string };

/** Sidebar groups. `key` is the second key of the "g then key" shortcut. */
export const NAV: { group: string; items: NavItem[] }[] = [
  {
    // not scoped to the switcher's channel: every channel side by side (the page after sign-in)
    group: "Every channel",
    items: [{ href: "/portfolio", label: "All channels", icon: LayoutGrid, key: "p" }],
  },
  {
    // all Pages side by side (unscoped), then the switcher's channel's Page
    group: "Facebook",
    items: [
      { href: "/all-facebook", label: "All Facebook pages", icon: Globe2, key: "e" },
      { href: "/facebook", label: "Facebook", icon: ThumbsUp, key: "b" },
    ],
  },
  {
    group: "Pipeline",
    items: [
      { href: "/", label: "Overview", icon: LayoutDashboard, key: "o" },
      { href: "/queue", label: "Queue", icon: ListOrdered, key: "q" },
      { href: "/calendar", label: "Calendar", icon: CalendarDays, key: "c" },
      { href: "/videos", label: "Videos", icon: Film, key: "v" },
    ],
  },
  {
    group: "Insights",
    items: [
      { href: "/scorecard", label: "Scorecard", icon: Gauge, key: "w" },
      { href: "/analytics", label: "Analytics", icon: BarChart3, key: "a" },
      { href: "/categories", label: "Categories", icon: Shapes, key: "k" },
      { href: "/long", label: "Long videos", icon: MonitorPlay, key: "m" },
      { href: "/study", label: "Study", icon: GraduationCap, key: "y" },
    ],
  },
  {
    group: "Autopilot",
    items: [
      { href: "/growth", label: "Growth loop", icon: Repeat, key: "l" },
      { href: "/agents", label: "Agents", icon: Bot, key: "i" },
      { href: "/notifications", label: "Notifications", icon: Bell, key: "n" },
      { href: "/feedback", label: "Feedback", icon: MessageSquarePlus, key: "f" },
    ],
  },
  {
    group: "Configure",
    items: [
      { href: "/channels", label: "Channels", icon: Tv, key: "h" },
      { href: "/settings", label: "Settings", icon: Settings, key: "s" },
    ],
  },
];

export const NAV_ITEMS = NAV.flatMap((g) => g.items);

export const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

/** Title for the top bar: the deepest matching nav item, or "Video" on a video page. */
export function pageTitle(path: string): { section: string; title: string } {
  if (/^\/videos\/[^/]+/.test(path)) return { section: "Videos", title: path.split("/")[2] };
  const item = [...NAV_ITEMS].reverse().find((i) => isActive(path, i.href));
  const group = NAV.find((g) => g.items.includes(item!))?.group ?? "";
  return { section: group, title: item?.label ?? "" };
}
