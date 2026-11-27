"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Files,
  Home,
  LayoutTemplate,
  LogIn,
  LogOut,
  Palette,
  Plus,
  Settings,
  Wand,
} from "lucide-react";

import { signOutAction } from "@/app/actions/flyers";
import { CreditBadge } from "@/components/sharpflyer/credit-badge";
import { SharpFlyerLogo } from "@/components/sharpflyer/logo";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

export type AutoSaveStatus = "idle" | "saving" | "saved";

type AppShellContextValue = {
  creditBalance: number;
  setCreditBalance: React.Dispatch<React.SetStateAction<number>>;
  autoSaveStatus: AutoSaveStatus;
  setAutoSaveStatus: React.Dispatch<React.SetStateAction<AutoSaveStatus>>;
  openCreditSheet: () => void;
};

const AppShellContext = React.createContext<AppShellContextValue | null>(null);

export function useAppShell() {
  const ctx = React.useContext(AppShellContext);
  if (!ctx) {
    throw new Error("useAppShell must be used inside AppShell");
  }
  return ctx;
}

const MOBILE_TABS = [
  { href: "/app", label: "Home", icon: Home, matchExact: true },
  { href: "/app/templates", label: "Templates", icon: LayoutTemplate, matchExact: false },
  { href: "/app/create", label: "Create", icon: Plus, matchExact: false },
  { href: "/app/flyers", label: "My flyers", icon: Files, matchExact: false },
  { href: "/app/settings", label: "Account", icon: Settings, matchExact: false },
] as const;

const DESKTOP_NAV = [
  { href: "/app", label: "Home", icon: Home, matchExact: true },
  { href: "/app/templates", label: "Templates", icon: LayoutTemplate, matchExact: false },
  { href: "/app/billing", label: "Billing", icon: CreditCard, matchExact: false },
  { href: "/app/create", label: "Create", icon: Wand, matchExact: false },
  { href: "/app/flyers", label: "My flyers", icon: Files, matchExact: false },
  { href: "/app/brand", label: "Brand", icon: Palette, matchExact: false },
] as const;

function resolvePageTitle(pathname: string): {
  title: string;
  backHref?: string;
  isEditor: boolean;
} {
  if (pathname === "/app/create/ai") {
    return { title: "Create with AI", backHref: "/app/templates", isEditor: false };
  }
  if (pathname.startsWith("/app/create/")) {
    return { title: "Edit flyer", backHref: "/app/templates", isEditor: true };
  }
  if (pathname === "/app/create") {
    return { title: "Create flyer", backHref: "/app/templates", isEditor: false };
  }
  if (pathname.startsWith("/app/templates/")) {
    return { title: "Design details", backHref: "/app/templates", isEditor: false };
  }
  if (pathname.startsWith("/app/templates")) {
    return { title: "Templates", isEditor: false };
  }
  if (pathname.startsWith("/app/flyers")) {
    return { title: "My flyers", isEditor: false };
  }
  if (pathname.startsWith("/app/brand")) {
    return { title: "Brand profile", backHref: "/app/settings", isEditor: false };
  }
  if (pathname.startsWith("/app/billing")) {
    return { title: "Billing and credits", backHref: "/app/settings", isEditor: false };
  }
  if (pathname.startsWith("/app/settings")) {
    return { title: "Account", isEditor: false };
  }
  return { title: "Home", isEditor: false };
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "SF";
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return `${words[0]![0] ?? ""}${words[1]![0] ?? ""}`.toUpperCase();
}

export function AppShell({
  initialBalance,
  userEmail,
  accountName,
  isAuthenticated = true,
  children,
}: {
  initialBalance: number;
  userEmail: string;
  accountName?: string | null;
  needsOnboarding?: boolean;
  isAuthenticated?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/app";
  const [creditBalance, setCreditBalance] = React.useState(initialBalance);
  const [autoSaveStatus, setAutoSaveStatus] = React.useState<AutoSaveStatus>("idle");
  const [creditSheetOpen, setCreditSheetOpen] = React.useState(false);

  const { title, backHref, isEditor } = resolvePageTitle(pathname);
  const displayName = accountName?.trim() || userEmail.split("@")[0] || "Account";
  const initials = getInitials(displayName);
  const isHomeRoute = pathname === "/" || pathname === "/app";

  const openCreditSheet = React.useCallback(() => {
    setCreditSheetOpen(true);
  }, []);

  return (
    <AppShellContext.Provider
      value={{
        creditBalance,
        setCreditBalance,
        autoSaveStatus,
        setAutoSaveStatus,
        openCreditSheet,
      }}
    >
      <div className="flex min-h-dvh w-full flex-col bg-background text-foreground lg:flex-row lg:bg-surface">
        <Toaster />

        {/* Desktop Left Sidebar (248px at lg+) */}
        <aside
          aria-label="Sidebar navigation"
          className="hidden w-[248px] shrink-0 flex-col justify-between bg-surface p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh"
        >
          <div className="flex flex-col gap-7">
            <Link
              href="/app"
              className="inline-flex h-12 items-center rounded-xl px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <SharpFlyerLogo size={28} variant="accent" />
            </Link>

            <nav aria-label="Primary" className="flex flex-col gap-2">
              {DESKTOP_NAV.map((item) => {
                const Icon = item.icon;
                const active = item.matchExact
                  ? pathname === item.href || (item.href === "/app" && pathname === "/")
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex h-11 items-center gap-3 rounded-xl px-3.5 text-small transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-info-tint font-semibold text-brand-text"
                        : "font-medium text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                    )}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-1 top-2.5 h-6 w-[3px] rounded-full bg-brand"
                      />
                    )}
                    <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-2.5">
            {isAuthenticated ? (
              <>
                <Link
                  href="/app/settings"
                  className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 outline-none transition-colors hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-info-tint text-micro font-semibold text-brand-text"
                  >
                    {initials}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-caption font-semibold text-foreground">
                      {displayName}
                    </span>
                    <span className="truncate text-micro text-muted-foreground" title={userEmail}>
                      {userEmail}
                    </span>
                  </span>
                </Link>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    aria-label="Sign out"
                    title="Sign out"
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <LogOut className="size-4" strokeWidth={1.75} />
                  </button>
                </form>
              </>
            ) : (
              <Link
                href="/auth?next=%2Fapp"
                className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg p-1 outline-none transition-colors hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-info-tint text-micro font-semibold text-brand-text"
                  >
                    SF
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-caption font-semibold text-foreground">
                      Sign in
                    </span>
                    <span className="truncate text-micro text-muted-foreground">
                      Save your flyers
                    </span>
                  </span>
                </span>
                <LogIn className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
              </Link>
            )}
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex min-w-0 flex-1 flex-col bg-background lg:my-3 lg:mr-3 lg:overflow-hidden lg:rounded-[24px] lg:border lg:border-border">
          {/* Top App Bar (56px mobile / 64px desktop) */}
          <header
            className={cn(
              "sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between border-b border-border px-5 lg:h-16 lg:px-10",
              isHomeRoute ? "bg-info-tint" : "bg-background",
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              {backHref ? (
                <Link
                  href={backHref}
                  aria-label="Back"
                  className="inline-flex size-11 -ml-2 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ArrowLeft className="size-5" strokeWidth={1.75} />
                </Link>
              ) : (
                <Link
                  href="/app"
                  aria-label="SharpFlyer home"
                  className="inline-flex items-center lg:hidden"
                >
                  <SharpFlyerLogo size={24} showWordmark={false} variant="accent" />
                </Link>
              )}
              <span className="truncate text-body-strong text-foreground">
                {title}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Auto-save indicator slot for the editor */}
              {isEditor && autoSaveStatus !== "idle" && (
                <span
                  data-testid="autosave-indicator"
                  aria-live="polite"
                  className="text-caption text-muted-foreground"
                >
                  {autoSaveStatus === "saving" ? "Saving…" : "Saved"}
                </span>
              )}
              <CreditBadge
                balance={creditBalance}
                open={creditSheetOpen}
                onOpenChange={setCreditSheetOpen}
              />
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 pb-[calc(64px+env(safe-area-inset-bottom))] lg:pb-0">
            {children}
          </main>

          {/* Mobile Bottom Tab Bar (64px + safe-area) */}
          <nav
            aria-label="Bottom navigation"
            className="fixed inset-x-0 bottom-0 z-10 flex h-[calc(64px+env(safe-area-inset-bottom))] items-center justify-around border-t border-border bg-background pb-[env(safe-area-inset-bottom)] shadow-1 lg:hidden"
          >
            {MOBILE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = tab.matchExact
                ? pathname === tab.href || (tab.href === "/app" && pathname === "/")
                : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-1 py-1.5 text-micro transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "text-brand-text font-semibold" : "text-muted-foreground",
                  )}
                >
                  <Icon className="size-6 shrink-0" strokeWidth={active ? 2.25 : 1.75} />
                  <span className="text-[11px] leading-none">{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </AppShellContext.Provider>
  );
}
