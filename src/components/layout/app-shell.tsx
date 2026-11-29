"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, ChevronsLeft, ChevronsRight, LogOut, Menu, Search, Settings, X } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { navigation } from "@/config/navigation";
import { cn, initials } from "@/lib/utils";
import type { Role } from "@/types";

type Notification = { id: string; title: string; date: string };
type Props = {
  role: Role;
  user: { name: string; email: string };
  notifications: Notification[];
  searchPath: string;
  searchPlaceholder: string;
  announcementsHref: string;
  settingsHref?: string;
  children: React.ReactNode;
};

const ROLE_LABEL: Record<Role, string> = { ADMIN: "Administrator", TEACHER: "Teacher", STUDENT: "Student" };

function Popover({ label, trigger, children }: { label: string; trigger: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={label} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex items-center rounded-full transition-colors hover:bg-accent focus-visible:rounded-full">
        {trigger}
      </button>
      {open && <div className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border bg-popover p-2 text-popover-foreground shadow-lift">{children}</div>}
    </div>
  );
}

export function AppShell({ role, user, notifications, searchPath, searchPlaceholder, announcementsHref, settingsHref, children }: Props) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = navigation[role];

  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const isActive = (href: string, index: number) => (index === 0 ? pathname === href : pathname === href || pathname.startsWith(href + "/"));

  const links = (compact: boolean) => (
    <nav aria-label="Primary" className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-4">
      {items.map((item, i) => {
        const active = isActive(item.href, i);
        return (
          <Link key={item.href} href={item.href} title={compact ? item.label : undefined} aria-current={active ? "page" : undefined}
            className={cn("flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors", compact && "justify-center", active ? "bg-primary text-primary-foreground shadow-sm" : "text-slate-300 hover:bg-white/10 hover:text-white")}>
            <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
            <span className={compact ? "sr-only" : ""}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className={cn("sticky top-0 hidden h-screen shrink-0 flex-col bg-navy transition-[width] duration-200 lg:flex", collapsed ? "w-[76px]" : "w-64")}>
        <div className={cn("flex h-16 items-center px-5", collapsed && "justify-center px-0")}>
          {collapsed ? (
            <Link href="/" aria-label="EduManage home" className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-primary text-lg font-bold text-primary-foreground">E</Link>
          ) : (
            <Logo light />
          )}
        </div>
        {links(collapsed)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} aria-hidden />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col bg-navy shadow-lift" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <div className="flex h-16 items-center justify-between px-5">
              <Logo light />
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-md p-2 text-slate-300 hover:bg-white/10"><X className="h-5 w-5" /></button>
            </div>
            {links(false)}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b bg-card/80 px-4 backdrop-blur-md sm:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu /></Button>
          <Button variant="ghost" size="icon" className="hidden lg:inline-flex" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed((v) => !v)}>
            {collapsed ? <ChevronsRight /> : <ChevronsLeft />}
          </Button>
          <form action={searchPath} method="get" className="relative hidden max-w-md flex-1 sm:block">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" aria-hidden />
            <input name="q" placeholder={searchPlaceholder} aria-label={searchPlaceholder} className="h-10 w-full rounded-[10px] border border-input bg-background pl-10 pr-3 text-sm placeholder:text-muted-foreground" />
          </form>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            <Popover label="Notifications" trigger={
              <span className="relative flex h-10 w-10 items-center justify-center">
                <Bell className="h-5 w-5" aria-hidden />
                {notifications.length > 0 && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-destructive" aria-hidden />}
              </span>
            }>
              <p className="px-3 py-2 text-sm font-semibold">Latest announcements</p>
              {notifications.length === 0 ? (
                <p className="px-3 pb-3 text-sm text-muted-foreground">No announcements yet.</p>
              ) : (
                <ul>
                  {notifications.map((n) => (
                    <li key={n.id} className="rounded-lg px-3 py-2 hover:bg-accent">
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="text-xs text-muted-foreground">{n.date}</p>
                    </li>
                  ))}
                </ul>
              )}
              <Link href={announcementsHref} className="mt-1 block rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-accent">View all announcements</Link>
            </Popover>
            <Popover label="Account menu" trigger={
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground">{initials(user.name)}</span>
            }>
              <div className="px-3 py-2">
                <p className="text-sm font-semibold">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                <Badge className="mt-2">{ROLE_LABEL[role]}</Badge>
              </div>
              {settingsHref && (
                <Link href={settingsHref} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent"><Settings className="h-4 w-4" aria-hidden /> Settings</Link>
              )}
              <form action={logoutAction}>
                <button type="submit" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-destructive hover:bg-destructive/10"><LogOut className="h-4 w-4" aria-hidden /> Logout</button>
              </form>
            </Popover>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1300px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
