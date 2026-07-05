import { Agent } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Star, Building2, MapPin } from "lucide-react";
import { motion } from "framer-motion";

interface AgentCardProps {
  agent: Agent;
}

export function AgentCard({ agent }: AgentCardProps) {
  const photo = agent.photoUrl || "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&q=80";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 group"
      data-testid={`card-agent-${agent.id}`}
    >
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 rounded-full overflow-hidden shrink-0 border border-border">
            <img src={photo} alt={agent.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
          </div>
          <div className="flex-1 min-w-0">
            <Link href={`/agents/${agent.id}`} className="block group/link">
              <h3 className="font-serif text-xl font-semibold text-primary truncate group-hover/link:text-accent transition-colors">
                {agent.name}
              </h3>
            </Link>
            
            {agent.company && (
              <div className="flex items-center text-sm text-muted-foreground mt-1 truncate">
                <Building2 className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                <span className="truncate">{agent.company.name}</span>
              </div>
            )}
            
            {agent.location && (
              <div className="flex items-center text-sm text-muted-foreground mt-1 truncate">
                <MapPin className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                <span className="truncate">{agent.location.name}</span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 pt-5 border-t border-border">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Listings</div>
            <div className="font-semibold text-primary">{agent.listingCount || 0} Properties</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Rating</div>
            <div className="flex items-center gap-1 font-semibold text-primary">
              <Star className="w-4 h-4 fill-accent text-accent" />
              {agent.rating ? agent.rating.toFixed(1) : "New"}
            </div>
          </div>
        </div>

        {agent.specialization && agent.specialization.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {agent.specialization.slice(0, 3).map((spec, i) => (
              <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-secondary text-secondary-foreground">
                {spec}
              </span>
            ))}
            {agent.specialization.length > 3 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-secondary text-muted-foreground">
                +{agent.specialization.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
