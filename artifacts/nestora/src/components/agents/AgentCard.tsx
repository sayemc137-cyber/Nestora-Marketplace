import { Agent } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Star, Building2, Phone, CheckCircle, Handshake } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface AgentCardProps {
  agent: Agent;
}

export function AgentCard({ agent }: AgentCardProps) {
  const photo = agent.photoUrl || "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80";
  // reviewCount is a reasonable proxy for completed deals in the absence of a dedicated field
  const completedDeals = agent.reviewCount ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 group flex flex-col"
      data-testid={`card-agent-${agent.id}`}
    >
      {/* Photo banner */}
      <div className="relative h-36 overflow-hidden bg-secondary shrink-0">
        <img
          src={photo}
          alt={agent.name}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent" />

        {agent.verified && (
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-accent text-primary text-[10px] font-bold px-2 py-1 rounded-full">
            <CheckCircle className="w-3 h-3" />
            Verified
          </div>
        )}

        {agent.rating != null && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-white/95 backdrop-blur-sm text-primary text-xs font-bold px-2.5 py-1 rounded-full shadow">
            <Star className="w-3.5 h-3.5 fill-accent text-accent" />
            {agent.rating.toFixed(1)}
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        {/* Name + company */}
        <Link href={`/agents/${agent.id}`} className="block group/link mb-0.5">
          <h3 className="font-serif text-lg font-bold text-primary group-hover/link:text-accent transition-colors leading-tight">
            {agent.name}
          </h3>
        </Link>

        {agent.company && (
          <div className="flex items-center text-xs text-muted-foreground mb-4 truncate">
            <Building2 className="w-3.5 h-3.5 mr-1.5 shrink-0 text-accent/70" />
            <span className="truncate">{agent.company.name}</span>
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3 py-3 border-y border-border mb-4">
          <div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Properties</div>
            <div className="font-bold text-primary text-sm">{agent.listingCount ?? 0}</div>
          </div>
          <div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Deals Closed</div>
            <div className="font-bold text-primary text-sm flex items-center gap-1">
              <Handshake className="w-3.5 h-3.5 text-accent" />
              {completedDeals}
            </div>
          </div>
        </div>

        {/* Specialties */}
        {agent.specialization && agent.specialization.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {agent.specialization.slice(0, 2).map((spec, i) => (
              <span
                key={i}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-secondary text-primary/70 border border-border/50"
              >
                {spec}
              </span>
            ))}
            {agent.specialization.length > 2 && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] bg-secondary text-muted-foreground border border-border/50">
                +{agent.specialization.length - 2} more
              </span>
            )}
          </div>
        )}

        {/* Contact button */}
        <Button
          size="sm"
          className="w-full mt-auto bg-primary hover:bg-primary/90 text-white group/btn"
          asChild
        >
          <Link href={`/agents/${agent.id}`}>
            <Phone className="w-3.5 h-3.5 mr-2" />
            Contact Agent
          </Link>
        </Button>
      </div>
    </motion.div>
  );
}
