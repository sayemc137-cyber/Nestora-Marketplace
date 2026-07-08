import { useGetCompanyAgents } from "@workspace/api-client-react";
import { PortalLayout } from "@/layouts/PortalLayout";
import { PageMeta } from "@/components/seo/PageMeta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { CheckCircle, Star, Phone, Eye, Users } from "lucide-react";

const COMPANY_ID = 1;

export default function PortalAgents() {
  const { data: agents, isLoading } = useGetCompanyAgents(COMPANY_ID, {
    query: { queryKey: ["portalAgents"] },
  });

  return (
    <PortalLayout title="Agents">
      <PageMeta title="Agents – Nestora Portal" />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-primary">Your Agents</h2>
          <p className="text-sm text-muted-foreground mt-1">{agents?.length ?? 0} agents on your team</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
        </div>
      ) : !agents?.length ? (
        <div className="bg-white rounded-2xl border border-border/60 shadow-sm flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <Users className="w-7 h-7 text-primary/30" />
          </div>
          <h3 className="font-semibold text-primary mb-1">No agents yet</h3>
          <p className="text-muted-foreground text-sm">Contact Nestora support to add agents to your company.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {agents.map(agent => (
            <div key={agent.id} className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="relative h-24 bg-gradient-to-r from-primary/80 to-primary overflow-hidden">
                <img
                  src={agent.photoUrl ?? "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80"}
                  alt={agent.name}
                  className="absolute inset-0 w-full h-full object-cover opacity-40 object-top"
                />
                {agent.verified && (
                  <Badge className="absolute top-3 right-3 bg-emerald-500/90 text-white border-emerald-500 text-[10px] gap-1">
                    <CheckCircle className="w-3 h-3" /> Verified
                  </Badge>
                )}
              </div>
              <div className="p-5 -mt-8 relative">
                <div className="w-14 h-14 rounded-full border-4 border-white shadow-md overflow-hidden bg-secondary mb-3">
                  <img
                    src={agent.photoUrl ?? "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=80"}
                    alt={agent.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <h3 className="font-serif font-bold text-primary text-base leading-tight">{agent.name}</h3>
                {agent.bio && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{agent.bio}</p>}

                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border/60 text-xs text-muted-foreground">
                  {agent.rating != null && (
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3 fill-accent text-accent" />
                      {agent.rating.toFixed(1)}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {agent.listingCount ?? 0} listings
                  </span>
                </div>

                <Button variant="outline" size="sm" asChild className="w-full mt-4 gap-2 text-xs h-8">
                  <a href={`/agents/${agent.id}`} target="_blank" rel="noopener noreferrer">
                    <Eye className="w-3 h-3" /> View Profile
                  </a>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}
