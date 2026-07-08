import { useState } from "react";
import { useListProperties } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { PropertyGrid } from "@/components/properties/PropertyGrid";
import { PropertyFilters } from "@/components/properties/PropertyFilters";
import { PageMeta } from "@/components/seo/PageMeta";
import { LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Buy() {
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [filters, setFilters] = useState<any>({ purpose: "buy" });
  const [page, setPage] = useState(1);

  const { data, isLoading } = useListProperties(
    { ...filters, page, limit: 12 },
    { query: { queryKey: ["listProperties", filters, page] } }
  );

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0">
      <PageMeta
        title="Properties for Sale in Bangladesh"
        description="Browse premium properties for sale across Dhaka — apartments, villas, penthouses and commercial spaces in top locations."
        url="/buy"
      />
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-serif font-bold text-primary mb-2">Properties for Sale</h1>
            <p className="text-muted-foreground">Discover premium real estate available for purchase across Bangladesh.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-secondary p-1 rounded-lg border border-border">
              <Button 
                variant={layout === "grid" ? "secondary" : "ghost"} 
                size="sm" 
                className={layout === "grid" ? "bg-white shadow-sm" : ""}
                onClick={() => setLayout("grid")}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button 
                variant={layout === "list" ? "secondary" : "ghost"} 
                size="sm" 
                className={layout === "list" ? "bg-white shadow-sm" : ""}
                onClick={() => setLayout("list")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <div className="sticky top-28">
              <PropertyFilters 
                initialFilters={filters} 
                onFilterChange={(newFilters) => {
                  setFilters({ ...newFilters, purpose: "buy" });
                  setPage(1);
                }} 
              />
            </div>
          </aside>
          
          <div className="lg:col-span-3">
            <PropertyGrid 
              properties={data?.data} 
              isLoading={isLoading} 
              layout={layout} 
            />
            
            {data && data.totalPages && data.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-12">
                <Button 
                  variant="outline" 
                  disabled={page === 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="flex items-center px-4 text-sm font-medium">
                  Page {page} of {data.totalPages}
                </span>
                <Button 
                  variant="outline" 
                  disabled={page === data.totalPages}
                  onClick={() => setPage(p => p + 1)}
                >
                  Next
                </Button>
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
