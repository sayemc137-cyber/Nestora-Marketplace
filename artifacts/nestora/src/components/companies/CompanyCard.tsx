import { Company } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Star, CheckCircle, Home, Users } from "lucide-react";
import { motion } from "framer-motion";

interface CompanyCardProps {
  company: Company;
}

export function CompanyCard({ company }: CompanyCardProps) {
  const logo = company.logoUrl || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 group ${company.verified ? "border-accent/30" : "border-border"}`}
      data-testid={`card-company-${company.id}`}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="w-16 h-16 rounded border border-border overflow-hidden bg-white shrink-0">
            <img src={logo} alt={company.name} className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform" />
          </div>
          {company.verified && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-accent/10 text-accent text-xs font-semibold uppercase tracking-wider">
              <CheckCircle className="w-3.5 h-3.5" />
              Verified
            </div>
          )}
        </div>

        <Link href={`/companies/${company.id}`} className="block group/link mb-2">
          <h3 className="font-serif text-xl font-semibold text-primary truncate group-hover/link:text-accent transition-colors">
            {company.name}
          </h3>
        </Link>
        
        <p className="text-sm text-muted-foreground line-clamp-2 mb-6 h-10">
          {company.description || "Premium real estate agency."}
        </p>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
          <div className="flex items-center gap-2">
            <Home className="w-4 h-4 text-muted-foreground" />
            <div className="text-sm font-medium text-primary">{company.listingCount || 0} Listings</div>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <div className="text-sm font-medium text-primary">{company.agentCount || 0} Agents</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
