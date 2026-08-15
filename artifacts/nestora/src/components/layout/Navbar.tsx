import { Link, useLocation } from "wouter";
import { useAuth } from "@clerk/react";
import { Search, Menu, User, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Navbar() {
  const [location] = useLocation();
  const { isSignedIn } = useAuth();

  const navLinks = [
    { href: "/buy", label: "Buy" },
    { href: "/rent", label: "Rent" },
    { href: "/new-projects", label: "New Projects" },
    { href: "/companies", label: "Companies" },
    { href: "/agents", label: "Agents" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-primary/10 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2" data-testid="link-logo">
            <span className="font-serif text-2xl font-bold tracking-tight text-white">
              Nestora<span className="text-accent">.</span>
            </span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-accent ${location.startsWith(link.href) ? "text-accent" : "text-gray-300"}`}
                data-testid={`link-nav-${link.label.toLowerCase()}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 mr-4">
            <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-white/10" data-testid="button-lang-en">EN</Button>
            <span className="text-gray-600">|</span>
            <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-500 hover:bg-transparent cursor-not-allowed" data-testid="button-lang-bn" disabled>বাং</Button>
          </div>
          
          <Link href="/search" className="text-gray-300 hover:text-accent transition-colors hidden sm:block" data-testid="link-search-icon">
            <Search className="w-5 h-5" />
          </Link>
          
          <Button asChild variant="outline" className="hidden sm:flex border-accent text-accent hover:bg-accent hover:text-primary transition-colors" data-testid="button-login">
            <Link href={isSignedIn ? "/portal" : "/sign-in"}>
            <User className="w-4 h-4 mr-2" />
            {isSignedIn ? "Portal" : "Sign In"}
            </Link>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden text-white hover:bg-white/10" data-testid="button-mobile-menu">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-primary text-white border-l-primary/20">
              <div className="flex flex-col gap-6 mt-8">
                {navLinks.map((link) => (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    className="text-lg font-medium text-gray-300 hover:text-accent"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="h-px bg-white/10 w-full my-4" />
                <Button asChild className="w-full bg-accent text-primary hover:bg-accent/90">
                  <Link href={isSignedIn ? "/portal" : "/sign-in"}>
                    {isSignedIn ? "Open Portal" : "Sign In"}
                  </Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
