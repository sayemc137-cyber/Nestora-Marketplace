import { Property } from "@workspace/api-client-react";
import { PropertyCard } from "./PropertyCard";
import { Skeleton } from "@/components/ui/skeleton";

interface PropertyGridProps {
  properties?: Property[];
  isLoading: boolean;
  layout?: "grid" | "list";
}

export function PropertyGrid({ properties, isLoading, layout = "grid" }: PropertyGridProps) {
  if (isLoading) {
    return (
      <div className={`grid gap-6 ${layout === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={`flex ${layout === "list" ? "flex-col sm:flex-row gap-6" : "flex-col gap-4"}`}>
            <Skeleton className={layout === "list" ? "w-full sm:w-72 h-48 rounded-xl" : "w-full aspect-[4/3] rounded-xl"} />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="flex gap-4 pt-4">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!properties || properties.length === 0) {
    return (
      <div className="text-center py-20 bg-white border border-border border-dashed rounded-xl">
        <h3 className="text-xl font-serif font-medium text-primary mb-2">No properties found</h3>
        <p className="text-muted-foreground max-w-sm mx-auto">
          We couldn't find any properties matching your criteria. Try adjusting your filters.
        </p>
      </div>
    );
  }

  return (
    <div className={`grid gap-6 ${layout === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}>
      {properties.map((property) => (
        <PropertyCard key={property.id} property={property} layout={layout} />
      ))}
    </div>
  );
}
