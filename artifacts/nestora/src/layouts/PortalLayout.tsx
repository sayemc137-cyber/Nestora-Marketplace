import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useClerk, useUser } from "@clerk/react";
import {
  LayoutDashboard, Home, Users, UserCircle, LogOut,
  ChevronLeft, ChevronRight, Building2, Bell, Search,
  ExternalLink, Menu, X, MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard",    href: "/portal",            icon: LayoutDashboard },
  { label: "Properties",   href: "/portal/properties", icon: Home },
  { label: "Leads",        href: "/portal/leads",      icon: MessageSquare },
  { label: "Company Profile", href: "/portal/profile", icon: Building2 },
  { label: "Agents",       href: "/portal/agents",     icon: Users },
];

interface PortalLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function PortalLayout({ children, title }: PortalLayoutProps) {
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { signOut } = useClerk();
  const { user } = useUser();
  const displayName = user?.firstName || user?.emailAddresses[0]?.emailAddress || "Nestora User";
  const initials = displayName.trim().slice(0, 1).toUpperCase();

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={cn(
        "flex items-center gap-3 px-5 py-5 border-b border-white/10",
        collapsed && "px-3 justify-center"
      )}>
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0">
          <span className="text-primary font-bold text-sm font-serif">N</span>
        </div>
        {!collapsed && (
          <div>
            <div className="text-white font-serif font-bold text-lg leading-none">Nestora</div>
            <div className="text-white/40 text-[10px] uppercase tracking-widest mt-0.5">Company Portal</div>
          </div>
        )}
      </div>

      {/* Company switcher */}
      {!collapsed && (
        <div className="mx-3 my-3 bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4 text-accent" />
          </div>
          <div className="min-w-0">
            <div className="text-white font-semibold text-sm truncate">Sheltech Ltd.</div>
            <div className="text-white/40 text-xs">ID: NST-C-00001</div>
          </div>
          <Badge className="ml-auto bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px] shrink-0">
            Verified
          </Badge>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5" aria-label="Portal navigation">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const isActive = href === "/portal" ? location === "/portal" : location.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-accent group",
                collapsed && "justify-center px-2",
                isActive
                  ? "bg-accent text-primary"
                  : "text-white/60 hover:text-white hover:bg-white/8"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              {!collapsed && <span>{label}</span>}
              {collapsed && (
                <span className="sr-only">{label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-4 space-y-0.5 border-t border-white/10 pt-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/50 hover:text-white hover:bg-white/8 transition-all duration-150",
            collapsed && "justify-center px-2"
          )}
        >
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span>View Website</span>}
        </a>
        <button
          onClick={() => signOut({ redirectUrl: "/" })}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150",
            collapsed && "justify-center px-2"
          )}
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col bg-[#0F172A] transition-all duration-300 shrink-0",
          collapsed ? "w-16" : "w-60"
        )}
        aria-label="Company portal sidebar"
      >
        <SidebarContent />
        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="absolute left-0 top-1/2 -translate-y-1/2 translate-x-[calc(var(--sidebar-w)-12px)] z-10 w-6 h-6 rounded-full bg-accent text-primary flex items-center justify-center shadow-md border border-accent/50 transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-accent"
          style={{ "--sidebar-w": collapsed ? "64px" : "240px" } as React.CSSProperties}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-[#0F172A] z-50">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-14 bg-white border-b border-border/60 flex items-center gap-4 px-6 shrink-0 sticky top-0 z-30">
          <button
            className="md:hidden text-primary"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          {title && (
            <h1 className="text-base font-semibold text-primary truncate">{title}</h1>
          )}
          <div className="ml-auto flex items-center gap-3">
            <button className="relative text-muted-foreground hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-accent rounded-full p-1" aria-label="Notifications">
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-red-500" aria-label="New notifications" />
            </button>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-sm font-bold" aria-label={`${displayName} avatar`} title={displayName}>
              {initials}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
