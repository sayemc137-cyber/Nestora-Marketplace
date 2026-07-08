import { useState } from "react";
import { useListAgents } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { AgentCard } from "@/components/agents/AgentCard";
import { PageMeta } from "@/components/seo/PageMeta";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";

export default function Agents() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data: agents, isLoading } = useListAgents(
    { search: debouncedSearch, limit: 50 },
    { query: { queryKey: ["listAgents", debouncedSearch] } }
  );

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0">
      <PageMeta
        title="Real Estate Agents in Bangladesh"
        description="Connect with verified, highly-rated real estate agents across Bangladesh. Find specialists in residential, commercial, and luxury properties."
        url="/agents"
      />
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-border pb-8">
          <div>
            <h1 className="text-4xl font-serif font-bold text-primary mb-3">Real Estate Agents</h1>
            <p className="text-muted-foreground max-w-2xl text-lg">Connect with highly-rated professionals to guide your property journey.</p>
          </div>
          <div className="w-full md:w-80 relative shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Search agents by name..." 
              className="pl-9 h-12 rounded-xl bg-white border-border"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="border border-border rounded-xl p-6 bg-white">
                <div className="flex gap-4">
                  <Skeleton className="w-20 h-20 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-6 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : agents && agents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {agents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white border border-border border-dashed rounded-xl">
            <h3 className="text-xl font-serif font-medium text-primary mb-2">No agents found</h3>
            <p className="text-muted-foreground">Try adjusting your search term.</p>
          </div>
        )}
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
}
