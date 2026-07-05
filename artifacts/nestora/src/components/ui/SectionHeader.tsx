import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  viewAllLink?: string;
  viewAllText?: string;
}

export function SectionHeader({ title, subtitle, viewAllLink, viewAllText = "View All" }: SectionHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
      <div>
        <h2 className="text-3xl font-serif font-semibold text-primary" data-testid="text-section-title">{title}</h2>
        {subtitle && <p className="text-muted-foreground mt-2" data-testid="text-section-subtitle">{subtitle}</p>}
      </div>
      {viewAllLink && (
        <Link href={viewAllLink} className="inline-flex items-center text-sm font-medium text-accent hover:text-accent/80 transition-colors" data-testid="link-view-all">
          {viewAllText}
          <ArrowRight className="ml-1 w-4 h-4" />
        </Link>
      )}
    </div>
  );
}
