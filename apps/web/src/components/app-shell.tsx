"use client";

import {
  BarChart3,
  Bell,
  Building2,
  CreditCard,
  HelpCircle,
  LayoutDashboard,
  ListOrdered,
  Menu,
  Search,
  Settings,
  Sparkles,
  User,
  X
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links: { href: string; label: string; icon: typeof LayoutDashboard; match?: "exact" | "prefix" }[] = [
  { href: "/dashboard", label: "Início", icon: LayoutDashboard },
  { href: "/transactions", label: "Lançamentos", icon: ListOrdered },
  { href: "/reports", label: "Relatórios", icon: BarChart3 },
  { href: "/settings/org", label: "Organização", icon: Building2, match: "prefix" },
  { href: "/profile", label: "Perfil", icon: User },
  { href: "/billing", label: "Faturamento", icon: CreditCard },
  { href: "/help", label: "Ajuda", icon: HelpCircle },
  { href: "/onboarding", label: "Primeiros passos", icon: Sparkles }
];

function isActive(pathname: string, href: string, match: "exact" | "prefix" = "exact") {
  if (match === "prefix") return pathname === href || pathname.startsWith(`${href}/`);
  return pathname === href;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen flex bg-canvas text-foreground">
      <header className="md:hidden fixed top-0 left-0 right-0 z-[60] flex h-topbar items-center justify-between border-b border-border bg-surface px-4">
        <span className="text-sm font-semibold tracking-tight">Fluxo de Caixa</span>
        <button
          type="button"
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
          className="rounded-lg p-2 text-muted hover:bg-nav-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Fechar menu"
          className="fixed inset-0 z-[55] bg-foreground/20 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={[
          "fixed md:sticky top-0 z-[58] flex h-screen w-sidebar shrink-0 flex-col border-r border-border bg-surface",
          "transition-transform duration-200 ease-out md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        ].join(" ")}
      >
        <div className="hidden md:flex h-topbar items-center border-b border-border-subtle px-4">
          <span className="text-sm font-semibold tracking-tight">Fluxo de Caixa</span>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3 pt-16 md:pt-3">
          {links.map(({ href, label, icon: Icon, match }) => {
            const active = isActive(pathname, href, match ?? "exact");
            return (
              <Link
                key={href}
                href={href}
                className={[
                  "flex items-center gap-3 rounded-pill px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-nav-active text-foreground"
                    : "text-muted hover:bg-nav-hover hover:text-foreground"
                ].join(" ")}
              >
                <Icon className="h-5 w-5 shrink-0 opacity-90" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2 border-t border-border-subtle p-3">
          <Link
            href="/billing"
            className="block rounded-pill bg-accent-soft px-3 py-2 text-center text-sm font-medium text-accent hover:bg-accent/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Upgrade
          </Link>
          <Link
            href="/"
            className="block text-center text-xs text-muted hover:text-foreground focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Início público
          </Link>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col pt-topbar md:pt-0">
        <header className="hidden h-topbar shrink-0 items-center gap-4 border-b border-border bg-surface/80 px-6 backdrop-blur-sm md:flex">
          <div className="relative max-w-md flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
              aria-hidden
            />
            <input
              type="search"
              placeholder="Pesquisar…"
              className="input-field w-full py-2.5 pl-9 pr-3"
              aria-label="Pesquisar (em breve)"
              readOnly
            />
          </div>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              className="rounded-lg p-2 text-muted hover:bg-nav-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              aria-label="Notificações"
            >
              <Bell className="h-5 w-5" />
            </button>
            <Link
              href="/profile"
              className="rounded-lg p-2 text-muted hover:bg-nav-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              aria-label="Definições"
            >
              <Settings className="h-5 w-5" />
            </Link>
            <Link
              href="/profile"
              className="ml-2 flex items-center gap-2 rounded-pill border border-border-subtle bg-nav-hover px-3 py-1.5 text-sm font-medium hover:border-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-accent">
                <User className="h-4 w-4" />
              </span>
              Conta
            </Link>
          </div>
        </header>

        <div className="flex-1 overflow-auto">{children}</div>
      </div>
    </div>
  );
}
