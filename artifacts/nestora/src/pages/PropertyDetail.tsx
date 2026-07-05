import { useRoute } from "wouter";
import { useGetProperty, useGetSimilarProperties } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { LocationBreadcrumb } from "@/components/locations/LocationBreadcrumb";
import { PropertyImageGallery } from "@/components/properties/PropertyImageGallery";
import { PriceFormatter } from "@/components/properties/PriceFormatter";
import { PropertyGrid } from "@/components/properties/PropertyGrid";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BedDouble, Bath, Square, MapPin, Building, Phone, Mail, CheckCircle, Star } from "lucide-react";
import { formatArea, convertSqftToKatha } from "@/lib/formatters";

export default function PropertyDetail() {
  const [, params] = useRoute("/properties/:id");
  const id = params?.id ? parseInt(params.id) : 0;

  const { data: property, isLoading } = useGetProperty(id, { 
    query: { enabled: !!id, queryKey: ["getProperty", id] } 
  });

  const { data: similarProperties } = useGetSimilarProperties(id, {
    query: { enabled: !!id, queryKey: ["getSimilarProperties", id] }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Skeleton className="h-6 w-1/3 mb-6" />
          <Skeleton className="w-full aspect-[21/9] rounded-xl mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-32 w-full" />
            </div>
            <div className="lg:col-span-1">
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-serif text-primary mb-2">Property Not Found</h1>
            <p className="text-muted-foreground">The property you're looking for doesn't exist or has been removed.</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const breadcrumbItems = [
    ...(property.location ? [{ label: property.location.name, href: `/locations/${property.location.id}` }] : []),
    { label: property.type, href: `/${property.purpose === "buy" ? "buy" : "rent"}?type=${property.type}` },
    { label: property.title }
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0">
      <Navbar />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6">
          <LocationBreadcrumb items={breadcrumbItems} />
        </div>

        <div className="container mx-auto px-4 mb-8">
          <div className="rounded-2xl overflow-hidden">
            <PropertyImageGallery 
              images={property.images || []} 
              title={property.title} 
            />
          </div>
        </div>

        <div className="container mx-auto px-4 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-10">
              {/* Header Info */}
              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Badge className="bg-primary/10 text-primary border-none uppercase tracking-wider text-xs font-semibold px-3 py-1">
                        For {property.purpose === "buy" ? "Sale" : "Rent"}
                      </Badge>
                      {property.featured && (
                        <Badge className="bg-accent/10 text-accent border-none uppercase tracking-wider text-xs font-semibold px-3 py-1 flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-accent" />
                          Featured
                        </Badge>
                      )}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-serif font-bold text-primary leading-tight mb-2">
                      {property.title}
                    </h1>
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="w-4 h-4 mr-1.5 shrink-0" />
                      <span className="text-lg">{property.address ? `${property.address}, ` : ""}{property.location?.name}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <PriceFormatter 
                      price={property.price} 
                      unit={property.priceUnit} 
                      className="text-3xl md:text-4xl font-semibold text-primary block" 
                    />
                  </div>
                </div>

                {/* Key Stats */}
                <div className="flex flex-wrap gap-6 py-6 border-y border-border mt-8">
                  {property.bedrooms != null && (
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                        <BedDouble className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="text-2xl font-semibold text-primary">{property.bedrooms}</div>
                        <div className="text-sm text-muted-foreground">Bedrooms</div>
                      </div>
                    </div>
                  )}
                  {property.bathrooms != null && (
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                        <Bath className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="text-2xl font-semibold text-primary">{property.bathrooms}</div>
                        <div className="text-sm text-muted-foreground">Bathrooms</div>
                      </div>
                    </div>
                  )}
                  {property.area != null && (
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                        <Square className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="text-2xl font-semibold text-primary">{formatArea(property.area)}</div>
                        <div className="text-sm text-muted-foreground">
                          Area <span className="text-xs">({convertSqftToKatha(property.area)})</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <h2 className="text-2xl font-serif font-semibold text-primary mb-4">Description</h2>
                <div className="prose max-w-none text-muted-foreground whitespace-pre-line leading-relaxed">
                  {property.description || "No description provided for this property."}
                </div>
              </div>

              {/* Amenities */}
              {property.amenities && property.amenities.length > 0 && (
                <div>
                  <h2 className="text-2xl font-serif font-semibold text-primary mb-4">Amenities</h2>
                  <div className="flex flex-wrap gap-3">
                    {property.amenities.map((amenity, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-secondary px-4 py-2 rounded-lg border border-border/50">
                        <CheckCircle className="w-4 h-4 text-accent" />
                        <span className="text-primary font-medium">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              <div className="sticky top-28 bg-white border border-border rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-primary mb-6">Contact Agent</h3>
                
                {property.agent ? (
                  <div className="flex items-start gap-4 mb-6">
                    <img 
                      src={property.agent.photoUrl || "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&q=80"} 
                      alt={property.agent.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-border"
                    />
                    <div>
                      <h4 className="font-medium text-primary text-lg">{property.agent.name}</h4>
                      {property.agent.rating && (
                        <div className="flex items-center text-sm text-muted-foreground mt-1">
                          <Star className="w-3.5 h-3.5 fill-accent text-accent mr-1" />
                          {property.agent.rating.toFixed(1)} rating
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-muted-foreground mb-6 text-sm">
                    No specific agent assigned to this property. Contact the company directly.
                  </div>
                )}

                {property.company && (
                  <div className="bg-secondary p-4 rounded-lg mb-6 flex items-center gap-3">
                    <Building className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Listed by</div>
                      <div className="font-medium text-primary">{property.company.name}</div>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-white h-12 text-lg">
                    <Phone className="w-5 h-5 mr-2" />
                    Show Phone Number
                  </Button>
                  <Button variant="outline" className="w-full h-12 text-lg border-accent text-accent hover:bg-accent hover:text-primary">
                    <Mail className="w-5 h-5 mr-2" />
                    Send Email
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Properties */}
        {similarProperties && similarProperties.length > 0 && (
          <div className="bg-secondary py-16 mt-16 border-t border-border">
            <div className="container mx-auto px-4">
              <SectionHeader 
                title="Similar Properties" 
                subtitle={`More properties like ${property.title}`}
              />
              <PropertyGrid properties={similarProperties} isLoading={false} />
            </div>
          </div>
        )}
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
}
