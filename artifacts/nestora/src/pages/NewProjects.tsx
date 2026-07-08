import { useState } from "react";
import { useListProjects } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { PageMeta } from "@/components/seo/PageMeta";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export default function NewProjects() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const { data: projects, isLoading } = useListProjects(
    statusFilter !== "all" ? { status: statusFilter as any } : {},
    { query: { queryKey: ["listProjects", statusFilter] } }
  );

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0">
      <PageMeta
        title="New Property Projects in Bangladesh"
        description="Explore new real estate projects — off-plan, under construction, and ready to move. Discover pre-launch deals and exclusive projects by top developers."
        url="/new-projects"
      />
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-border pb-8">
          <div>
            <h1 className="text-4xl font-serif font-bold text-primary mb-3">New Projects</h1>
            <p className="text-muted-foreground max-w-2xl text-lg">Explore the latest and most prestigious real estate developments in Bangladesh, from pre-launch to ready-to-move-in.</p>
          </div>
          <div className="w-full md:w-64 shrink-0">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Projects</SelectItem>
                <SelectItem value="pre_launch">Pre-Launch</SelectItem>
                <SelectItem value="under_construction">Under Construction</SelectItem>
                <SelectItem value="ready">Ready to Move</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-4">
                <Skeleton className="w-full aspect-[16/9] rounded-xl" />
                <div className="space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : projects && projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white border border-border border-dashed rounded-xl">
            <h3 className="text-xl font-serif font-medium text-primary mb-2">No projects found</h3>
            <p className="text-muted-foreground">Try adjusting your status filter.</p>
          </div>
        )}
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
}
