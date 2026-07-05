import { useRoute } from "wouter";
import { useGetAgent, useGetAgentProperties } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { PropertyGrid } from "@/components/properties/PropertyGrid";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, MapPin, Building, Phone, Mail, Award, CheckCircle } from "lucide-react";
import { Link } from "wouter";

export default function AgentProfile() {
  const [, params] = useRoute("/agents/:id");
  const id = params?.id ? parseInt(params.id) : 0;

  const { data: agent, isLoading: isLoadingAgent } = useGetAgent(id, { 
    query: { enabled: !!id, queryKey: ["getAgent", id] } 
  });

  const { data: properties, isLoading: isLoadingProperties } = useGetAgentProperties(id, {
    query: { enabled: !!id, queryKey: ["getAgentProperties", id] }
  });

  if (isLoadingAgent) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row gap-8 mb-12">
            <Skeleton className="w-48 h-48 rounded-full shrink-0" />
            <div className="space-y-4 flex-1">
              <Skeleton className="h-10 w-1/3" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
          <Skeleton className="h-8 w-48 mb-6" />
          <Skeleton className="h-64 w-full" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <h1 className="text-2xl font-serif text-primary">Agent Not Found</h1>
        </div>
        <Footer />
      </div>
    );
  }

  const photo = agent.photoUrl || "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&q=80";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0">
      <Navbar />
      
      <main className="flex-1">
        {/* Agent Header */}
        <div className="bg-secondary border-b border-border pt-16 pb-12">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
              <div className="w-40 h-40 md:w-48 md:h-48 rounded-full border-4 border-white shadow-xl overflow-hidden shrink-0 bg-white">
                <img src={photo} alt={agent.name} className="w-full h-full object-cover" />
              </div>
              
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="text-4xl font-serif font-bold text-primary">{agent.name}</h1>
                  {agent.verified && (
                    <CheckCircle className="w-6 h-6 text-accent" />
                  )}
                </div>
                
                {agent.company && (
                  <Link href={`/companies/${agent.company.id}`} className="inline-flex items-center text-lg text-muted-foreground hover:text-accent transition-colors mb-4">
                    <Building className="w-5 h-5 mr-2" />
                    {agent.company.name}
                  </Link>
                )}

                <div className="flex flex-wrap gap-6 text-sm">
                  {agent.experience != null && (
                    <div className="flex items-center text-primary font-medium">
                      <Award className="w-4 h-4 mr-2 text-accent" />
                      {agent.experience} Years Experience
                    </div>
                  )}
                  {agent.rating != null && (
                    <div className="flex items-center text-primary font-medium">
                      <Star className="w-4 h-4 mr-1 text-accent fill-accent" />
                      {agent.rating.toFixed(1)} ({agent.reviewCount || 0} reviews)
                    </div>
                  )}
                  {agent.location && (
                    <div className="flex items-center text-primary font-medium">
                      <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                      {agent.location.name}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            
            {/* Sidebar Details */}
            <div className="lg:col-span-1 space-y-8">
              <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
                <h3 className="font-semibold text-primary mb-4">Contact Info</h3>
                <div className="space-y-4 text-sm">
                  <div className="flex items-center text-primary">
                    <Phone className="w-4 h-4 mr-3 text-muted-foreground shrink-0" />
                    <span className="font-medium">{agent.phone}</span>
                  </div>
                  {agent.email && (
                    <div className="flex items-center text-primary">
                      <Mail className="w-4 h-4 mr-3 text-muted-foreground shrink-0" />
                      <span className="font-medium truncate">{agent.email}</span>
                    </div>
                  )}
                </div>
              </div>

              {agent.specialization && agent.specialization.length > 0 && (
                <div className="bg-secondary p-6 rounded-xl border border-border">
                  <h3 className="font-semibold text-primary mb-4">Specialties</h3>
                  <div className="flex flex-wrap gap-2">
                    {agent.specialization.map((spec, i) => (
                      <span key={i} className="px-3 py-1 bg-white border border-border rounded-full text-xs font-medium text-primary">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {agent.bio && (
                <div>
                  <h3 className="font-semibold text-primary mb-3">About {agent.name.split(' ')[0]}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {agent.bio}
                  </p>
                </div>
              )}
            </div>

            {/* Listings */}
            <div className="lg:col-span-3">
              <h2 className="text-2xl font-serif font-semibold text-primary mb-6 border-b border-border pb-4">
                Active Listings ({properties?.length || 0})
              </h2>
              
              {properties && properties.length > 0 ? (
                <PropertyGrid properties={properties} isLoading={isLoadingProperties} />
              ) : (
                <div className="text-center py-16 bg-secondary rounded-xl border border-border border-dashed">
                  <h3 className="text-lg font-medium text-primary mb-2">No active listings</h3>
                  <p className="text-muted-foreground">This agent currently has no properties listed.</p>
                </div>
              )}
            </div>
            
          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
}
