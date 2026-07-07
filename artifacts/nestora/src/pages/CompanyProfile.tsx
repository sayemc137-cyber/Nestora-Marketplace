import { useRoute } from "wouter";
import { useGetCompany, useGetCompanyAgents, useGetCompanyProperties } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { PropertyGrid } from "@/components/properties/PropertyGrid";
import { AgentCard } from "@/components/agents/AgentCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, MapPin, Globe, Phone, Mail, Calendar, Home, Users } from "lucide-react";

export default function CompanyProfile() {
  const [, params] = useRoute("/companies/:id");
  const id = params?.id ? parseInt(params.id) : 0;

  const { data: company, isLoading: isLoadingCompany } = useGetCompany(id, { 
    query: { enabled: !!id, queryKey: ["getCompany", id] } 
  });

  const { data: properties, isLoading: isLoadingProperties } = useGetCompanyProperties(id, {
    query: { enabled: !!id, queryKey: ["getCompanyProperties", id] }
  });

  const { data: agents, isLoading: isLoadingAgents } = useGetCompanyAgents(id, {
    query: { enabled: !!id, queryKey: ["getCompanyAgents", id] }
  });

  if (isLoadingCompany) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1">
          <Skeleton className="h-64 w-full" />
          <div className="container mx-auto px-4 -mt-16">
            <Skeleton className="h-32 w-32 rounded-xl mb-4" />
            <Skeleton className="h-10 w-1/3 mb-4" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <h1 className="text-2xl font-serif text-primary">Company Not Found</h1>
        </div>
        <Footer />
      </div>
    );
  }

  const cover = company.coverUrl || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1600&q=80";
  const logo = company.logoUrl || "https://images.unsplash.com/photo-1560520653-9e0e4c89eb11?w=400&q=80";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0">
      <Navbar />
      
      <main className="flex-1">
        {/* Cover */}
        <div className="h-64 md:h-80 w-full relative">
          <img src={cover} alt="Cover" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-primary/40 mix-blend-multiply" />
        </div>

        <div className="container mx-auto px-4">
          <div className="relative -mt-20 md:-mt-24 mb-8 bg-white rounded-2xl border border-border p-6 shadow-xl flex flex-col md:flex-row gap-8 items-start md:items-center">
            <div className="w-32 h-32 md:w-40 md:h-40 bg-white rounded-xl border border-border p-4 shadow-sm shrink-0">
              <img src={logo} alt={company.name} className="w-full h-full object-contain" />
            </div>
            
            <div className="flex-1 w-full">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-3xl md:text-4xl font-serif font-bold text-primary flex items-center gap-3">
                    {company.name}
                    {company.verified && (
                      <CheckCircle className="w-6 h-6 text-accent" />
                    )}
                  </h1>
                  {company.location && (
                    <div className="flex items-center text-muted-foreground mt-2 text-lg">
                      <MapPin className="w-5 h-5 mr-1.5 shrink-0" />
                      {company.address ? `${company.address}, ` : ""}{company.location.name}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-x-8 gap-y-3 pt-4 border-t border-border">
                {company.phone && (
                  <div className="flex items-center text-sm font-medium text-primary">
                    <Phone className="w-4 h-4 mr-2 text-muted-foreground" /> {company.phone}
                  </div>
                )}
                {company.email && (
                  <div className="flex items-center text-sm font-medium text-primary">
                    <Mail className="w-4 h-4 mr-2 text-muted-foreground" /> {company.email}
                  </div>
                )}
                {company.website && (
                  <div className="flex items-center text-sm font-medium text-primary">
                    <Globe className="w-4 h-4 mr-2 text-muted-foreground" /> 
                    <a href={company.website} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                      Website
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-20">
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-secondary p-6 rounded-xl border border-border">
                <h3 className="font-semibold text-primary mb-4">Company Overview</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-4 border-b border-border/50">
                    <span className="text-muted-foreground flex items-center gap-2"><Home className="w-4 h-4"/> Listings</span>
                    <span className="font-semibold text-primary">{company.listingCount || 0}</span>
                  </div>
                  <div className="flex justify-between items-center pb-4 border-b border-border/50">
                    <span className="text-muted-foreground flex items-center gap-2"><Users className="w-4 h-4"/> Agents</span>
                    <span className="font-semibold text-primary">{company.agentCount || 0}</span>
                  </div>
                  {company.established && (
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground flex items-center gap-2"><Calendar className="w-4 h-4"/> Est.</span>
                      <span className="font-semibold text-primary">{company.established}</span>
                    </div>
                  )}
                </div>
              </div>
              
              {company.description && (
                <div className="bg-white p-6 rounded-xl border border-border">
                  <h3 className="font-semibold text-primary mb-3">About Us</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {company.description}
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-3">
              <Tabs defaultValue="properties" className="w-full">
                <TabsList className="bg-secondary mb-8 border border-border">
                  <TabsTrigger value="properties" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                    Properties ({properties?.total || 0})
                  </TabsTrigger>
                  <TabsTrigger value="agents" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                    Agents ({agents?.length || 0})
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="properties" className="mt-0 focus-visible:outline-none">
                  <PropertyGrid properties={properties?.data} isLoading={isLoadingProperties} />
                </TabsContent>
                
                <TabsContent value="agents" className="mt-0 focus-visible:outline-none">
                  {isLoadingAgents ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Skeleton className="h-48 w-full rounded-xl" />
                      <Skeleton className="h-48 w-full rounded-xl" />
                    </div>
                  ) : agents && agents.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {agents.map(agent => (
                        <AgentCard key={agent.id} agent={agent} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-white border border-border border-dashed rounded-xl text-muted-foreground">
                      No agents found for this company.
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
}
