import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Home, Search, Building2, User, Menu } from "lucide-react";

export function MobileNav() {
  const [location] = useLocation();

  const links = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/search", icon: Search, label: "Search" },
    { href: "/buy", icon: Building2, label: "Buy" },
    { href: "/agents", icon: User, label: "Agents" },
    { href: "/menu", icon: Menu, label: "More" },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-border z-50 pb-safe">
      <div className="flex justify-around items-center h-16">
        {links.map((link) => {
          const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));
          return (
            <Link 
              key={link.href} 
              href={link.href}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? "text-accent" : "text-muted-foreground hover:text-primary"}`}
            >
              <link.icon className={`w-5 h-5 ${isActive ? "fill-accent/20" : ""}`} />
              <span className="text-[10px] font-medium">{link.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
