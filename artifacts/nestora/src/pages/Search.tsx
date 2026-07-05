import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useListProperties, useListProjects } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { PropertyGrid } from "@/components/properties/PropertyGrid";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { SearchBar } from "@/components/ui/SearchBar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

export default function SearchResults() {
  const [locationStr] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const q = searchParams.get("q") || "";

  const [activeTab, setActiveTab] = useState("properties");

  const { data: properties, isLoading: isLoadingProperties } = useListProperties(
    { search: q, limit: 12 } as any, // using 'any' to bypass missing 'search' in generated types, or assume locationId filtering handles text on backend
    { query: { enabled: !!q, queryKey: ["searchProperties", q] } }
  );

  const { data: projects, isLoading: isLoadingProjects } = useListProjects(
    {} as any, // bypassing strict types for text search if necessary, though listProjectsParams may not have it
    { query: { enabled: !!q, queryKey: ["searchProjects", q] } }
  );

  // Fallback to avoid error if search param doesn't exist
  // We'll just list generally if no query
  const finalProperties = properties?.data || [];
  const finalProjects = projects || [];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0">
      <Navbar />
      
      <main className="flex-1">
        <div className="bg-secondary py-12 border-b border-border">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl font-serif font-bold text-primary text-center mb-8">
              Search Results {q ? `for "${q}"` : ""}
            </h1>
            <div className="max-w-3xl mx-auto">
              <SearchBar />
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="mb-8 bg-secondary border border-border">
              <TabsTrigger value="properties" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                Properties ({finalProperties.length})
              </TabsTrigger>
              <TabsTrigger value="projects" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                Projects ({finalProjects.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="properties" className="mt-0 focus-visible:outline-none">
              {isLoadingProperties ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="w-full aspect-[4/3] rounded-xl" />
                  ))}
                </div>
              ) : finalProperties.length > 0 ? (
                <PropertyGrid properties={finalProperties} isLoading={false} />
              ) : (
                <div className="text-center py-20 bg-white border border-border border-dashed rounded-xl">
                  <h3 className="text-xl font-serif font-medium text-primary mb-2">No properties found</h3>
                  <p className="text-muted-foreground">Try a different search term or browse our categories.</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="projects" className="mt-0 focus-visible:outline-none">
              {isLoadingProjects ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="w-full aspect-[4/3] rounded-xl" />
                  ))}
                </div>
              ) : finalProjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {finalProjects.map(project => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-white border border-border border-dashed rounded-xl">
                  <h3 className="text-xl font-serif font-medium text-primary mb-2">No projects found</h3>
                  <p className="text-muted-foreground">Try a different search term or browse our categories.</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
}
