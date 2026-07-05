import { ChevronRight, Home } from "lucide-react";
import { Link } from "wouter";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface LocationBreadcrumbProps {
  items: BreadcrumbItem[];
}

export function LocationBreadcrumb({ items }: LocationBreadcrumbProps) {
  return (
    <nav className="flex items-center text-sm text-muted-foreground mb-6 overflow-x-auto whitespace-nowrap pb-2">
      <Link href="/" className="hover:text-primary transition-colors flex items-center">
        <Home className="w-4 h-4 mr-1" />
        <span className="sr-only">Home</span>
      </Link>
      
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        
        return (
          <div key={index} className="flex items-center">
            <ChevronRight className="w-4 h-4 mx-1.5 shrink-0 opacity-50" />
            {isLast || !item.href ? (
              <span className="font-medium text-primary truncate max-w-[200px]" data-testid={`text-breadcrumb-${index}`}>
                {item.label}
              </span>
            ) : (
              <Link href={item.href} className="hover:text-primary transition-colors truncate max-w-[150px]" data-testid={`link-breadcrumb-${index}`}>
                {item.label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
