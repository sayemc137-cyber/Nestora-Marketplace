import { useGetFeaturedProperties, useGetFeaturedProjects, useGetTopCompanies, useGetTopAgents, useGetRecentProperties } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { PageMeta } from "@/components/seo/PageMeta";
import { SearchBar } from "@/components/ui/SearchBar";
import { StatsBadge } from "@/components/ui/StatsBadge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { CompanyCard } from "@/components/companies/CompanyCard";
import { AgentCard } from "@/components/agents/AgentCard";
import { PopularAreas } from "@/components/home/PopularAreas";
import { TrustSection } from "@/components/home/TrustSection";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: "easeOut" as const },
});

export default function Home() {
  const { data: featuredProperties } = useGetFeaturedProperties({ limit: 6 });
  const { data: featuredProjects } = useGetFeaturedProjects({ limit: 3 });
  const { data: topCompanies } = useGetTopCompanies({ limit: 4 });
  const { data: topAgents } = useGetTopAgents({ limit: 4 });
  const { data: recentProperties } = useGetRecentProperties({ limit: 3 });

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0">
      <PageMeta
        title="Nestora"
        description="Bangladesh's premier luxury real estate marketplace. Discover premium properties for sale and rent in Gulshan, Banani, Baridhara, Dhanmondi and across Dhaka."
        url="/"
      />
      <Navbar />

      {/* ── Hero ── */}
      <section className="relative pt-24 pb-32 overflow-hidden flex flex-col items-center justify-center min-h-[72vh]">
        <div className="absolute inset-0 bg-primary z-0" />
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&q=80')] bg-cover bg-center mix-blend-overlay" />
        {/* subtle bottom fade */}
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-background to-transparent z-10" />

        <div className="container relative z-10 mx-auto px-4 text-center">
          <motion.p
            {...fadeUp(0)}
            className="text-accent text-sm font-semibold uppercase tracking-widest mb-5"
          >
            Bangladesh's Premier Luxury Marketplace
          </motion.p>
          <motion.h1
            {...fadeUp(0.07)}
            className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-white mb-6 leading-tight max-w-4xl mx-auto"
          >
            Discover Bangladesh's Finest{" "}
            <span className="text-accent">Real Estate</span>
          </motion.h1>
          <motion.p
            {...fadeUp(0.14)}
            className="text-lg md:text-xl text-white/70 mb-12 max-w-2xl mx-auto"
          >
            The premium marketplace for luxury homes, commercial spaces, and exclusive projects in Dhaka and beyond.
          </motion.p>

          <motion.div
            {...fadeUp(0.21)}
            className="max-w-4xl mx-auto bg-white p-4 md:p-6 rounded-2xl md:rounded-[2rem] shadow-2xl"
          >
            <Tabs defaultValue="buy" className="w-full mb-6">
              <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 bg-secondary">
                <TabsTrigger value="buy">Buy</TabsTrigger>
                <TabsTrigger value="rent">Rent</TabsTrigger>
                <TabsTrigger value="projects">Projects</TabsTrigger>
              </TabsList>
            </Tabs>
            <SearchBar />
          </motion.div>
        </div>
      </section>

      <StatsBadge />

      <main className="flex-1">
        {/* ── Premium Collection ── */}
        {featuredProperties && featuredProperties.length > 0 && (
          <section className="py-20 bg-background">
            <div className="container mx-auto px-4">
              <SectionHeader
                title="Premium Collection"
                subtitle="Exclusive properties curated for the discerning buyer"
                viewAllLink="/buy"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProperties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Popular Areas ── */}
        <PopularAreas />

        {/* ── New Launches ── */}
        {featuredProjects && featuredProjects.length > 0 && (
          <section className="py-20 bg-secondary">
            <div className="container mx-auto px-4">
              <SectionHeader
                title="Exclusive New Launches"
                subtitle="The most anticipated real estate developments in Bangladesh"
                viewAllLink="/new-projects"
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {featuredProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Trusted Companies ── */}
        {topCompanies && topCompanies.length > 0 && (
          <section className="py-20 bg-background">
            <div className="container mx-auto px-4">
              <SectionHeader
                title="Trusted Companies"
                subtitle="Partner with Bangladesh's most reputable and verified real estate firms"
                viewAllLink="/companies"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {topCompanies.map((company) => (
                  <CompanyCard key={company.id} company={company} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Trust Pillars ── */}
        <TrustSection />

        {/* ── Featured Agents ── */}
        {topAgents && topAgents.length > 0 && (
          <section className="py-20 bg-secondary">
            <div className="container mx-auto px-4">
              <SectionHeader
                title="Featured Agents"
                subtitle="Connect with highly-rated professionals for your property journey"
                viewAllLink="/agents"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {topAgents.map((agent) => (
                  <AgentCard key={agent.id} agent={agent} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Fresh Listings ── */}
        {recentProperties && recentProperties.length > 0 && (
          <section className="py-20 bg-background">
            <div className="container mx-auto px-4">
              <SectionHeader
                title="Fresh on the Market"
                subtitle="The latest properties added to Nestora"
                viewAllLink="/search"
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recentProperties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
}
