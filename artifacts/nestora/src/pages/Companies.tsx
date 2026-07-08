import { useState } from "react";
import { useListCompanies } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { CompanyCard } from "@/components/companies/CompanyCard";
import { PageMeta } from "@/components/seo/PageMeta";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";

export default function Companies() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data: companies, isLoading } = useListCompanies(
    { search: debouncedSearch, limit: 50 },
    { query: { queryKey: ["listCompanies", debouncedSearch] } }
  );

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0">
      <PageMeta
        title="Real Estate Companies in Bangladesh"
        description="Browse verified real estate companies and agencies in Dhaka. Partner with trusted professionals for buying, selling, and renting property."
        url="/companies"
      />
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-border pb-8">
          <div>
            <h1 className="text-4xl font-serif font-bold text-primary mb-3">Real Estate Companies</h1>
            <p className="text-muted-foreground max-w-2xl text-lg">Partner with trusted agencies and verified real estate professionals across Bangladesh.</p>
          </div>
          <div className="w-full md:w-80 relative shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Search companies..." 
              className="pl-9 h-12 rounded-xl bg-white border-border"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="border border-border rounded-xl p-6 bg-white">
                <Skeleton className="w-16 h-16 rounded mb-4" />
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-6" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : companies && companies.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {companies.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white border border-border border-dashed rounded-xl">
            <h3 className="text-xl font-serif font-medium text-primary mb-2">No companies found</h3>
            <p className="text-muted-foreground">Try adjusting your search term.</p>
          </div>
        )}
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
}
