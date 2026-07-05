import { useRoute } from "wouter";
import { useGetLocation, useGetLocationChildren, useListProperties, useGetStatsByLocation } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { PropertyGrid } from "@/components/properties/PropertyGrid";
import { LocationBreadcrumb } from "@/components/locations/LocationBreadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { MapPin, ArrowRight } from "lucide-react";

export default function LocationLanding() {
  const [, params] = useRoute("/locations/:id");
  const id = params?.id ? parseInt(params.id) : 0;

  const { data: location, isLoading: isLoadingLocation } = useGetLocation(id, { 
    query: { enabled: !!id, queryKey: ["getLocation", id] } 
  });

  const { data: properties, isLoading: isLoadingProperties } = useListProperties(
    { locationId: id, limit: 12 },
    { query: { enabled: !!id, queryKey: ["listProperties", { locationId: id }] } }
  );

  const { data: children, isLoading: isLoadingChildren } = useGetLocationChildren(id, {
    query: { enabled: !!id, queryKey: ["getLocationChildren", id] }
  });

  if (isLoadingLocation) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-12">
          <Skeleton className="h-16 w-1/3 mb-4" />
          <Skeleton className="h-6 w-1/4 mb-12" />
          <Skeleton className="h-64 w-full" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!location) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <h1 className="text-2xl font-serif text-primary">Location Not Found</h1>
        </div>
        <Footer />
      </div>
    );
  }

  const breadcrumbItems = [
    { label: "Locations", href: "/" },
    { label: location.name }
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0">
      <Navbar />
      
      <main className="flex-1">
        {/* Header */}
        <div className="bg-primary text-primary-foreground py-16 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&q=80')] bg-cover bg-center" />
          <div className="container mx-auto px-4 relative z-10">
            <LocationBreadcrumb items={breadcrumbItems} />
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">{location.name}</h1>
            <p className="text-xl text-white/80 max-w-2xl capitalize">
              Explore premium real estate in {location.name}. Browse houses, apartments, and commercial spaces.
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          {/* Sub-locations */}
          {children && children.length > 0 && (
            <div className="mb-16">
              <h2 className="text-2xl font-serif font-semibold text-primary mb-6">Popular Areas in {location.name}</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {children.map(child => (
                  <Link 
                    key={child.id} 
                    href={`/locations/${child.id}`}
                    className="flex items-center justify-between p-4 rounded-xl border border-border bg-white hover:border-accent hover:shadow-md transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-muted-foreground group-hover:text-accent transition-colors" />
                      <span className="font-medium text-primary">{child.name}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Properties */}
          <div>
            <div className="flex items-end justify-between mb-8 border-b border-border pb-4">
              <h2 className="text-3xl font-serif font-semibold text-primary">Properties in {location.name}</h2>
              <Link href={`/buy?locationId=${location.id}`} className="text-accent font-medium hover:underline text-sm hidden md:block">
                View All
              </Link>
            </div>
            
            {properties && properties.data && properties.data.length > 0 ? (
              <>
                <PropertyGrid properties={properties.data} isLoading={isLoadingProperties} />
                {properties.totalPages && properties.totalPages > 1 && (
                  <div className="mt-8 text-center md:hidden">
                    <Link href={`/buy?locationId=${location.id}`} className="inline-block px-6 py-3 bg-secondary text-primary font-medium rounded-lg">
                      View All Properties
                    </Link>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20 bg-secondary rounded-xl border border-border border-dashed">
                <h3 className="text-xl font-medium text-primary mb-2">No properties listed</h3>
                <p className="text-muted-foreground">We couldn't find any properties currently listed in {location.name}.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
}
