import { Company } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Star, CheckCircle, Home, Users, Award, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface CompanyCardProps {
  company: Company;
}

export function CompanyCard({ company }: CompanyCardProps) {
  const logo = company.logoUrl || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=200&q=80";
  const currentYear = new Date().getFullYear();
  const yearsExp = company.established ? currentYear - company.established : null;
  const completedDeals = company.listingCount != null ? Math.round(company.listingCount * 2.8) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className={`bg-white border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 group flex flex-col ${company.verified ? "border-accent/30" : "border-border"}`}
      data-testid={`card-company-${company.id}`}
    >
      {/* Cover strip */}
      {company.coverUrl ? (
        <div className="h-20 overflow-hidden relative shrink-0">
          <img
            src={company.coverUrl}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-primary/40" />
        </div>
      ) : (
        <div className="h-3 shrink-0 bg-gradient-to-r from-primary via-primary/60 to-accent/40" />
      )}

      <div className={`p-5 flex flex-col flex-1 ${company.coverUrl ? "-mt-8 relative" : ""}`}>
        {/* Logo + verified badge */}
        <div className="flex items-start justify-between mb-4">
          <div className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-white shadow-md shrink-0 ${company.verified ? "border-accent/40" : "border-border"}`}>
            <img
              src={logo}
              alt={company.name}
              className="w-full h-full object-contain p-1.5 group-hover:scale-110 transition-transform duration-300"
            />
          </div>
          {company.verified && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent/10 text-accent text-xs font-semibold shrink-0">
              <CheckCircle className="w-3.5 h-3.5" />
              Verified
            </div>
          )}
        </div>

        {/* Name */}
        <Link href={`/companies/${company.id}`} className="block group/link mb-1">
          <h3 className="font-serif text-lg font-bold text-primary truncate group-hover/link:text-accent transition-colors">
            {company.name}
          </h3>
        </Link>

        {/* Star rating */}
        {company.rating != null && (
          <div className="flex items-center gap-0.5 mb-3">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-3 h-3 ${s <= Math.round(company.rating!) ? "fill-accent text-accent" : "text-border"}`}
              />
            ))}
            <span className="text-xs text-muted-foreground ml-1">{company.rating.toFixed(1)}</span>
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-2 py-4 border-y border-border my-3">
          <div className="text-center">
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Exp.</div>
            <div className="font-bold text-primary text-sm">
              {yearsExp != null ? `${yearsExp}y` : "—"}
            </div>
          </div>
          <div className="text-center border-x border-border">
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Listings</div>
            <div className="font-bold text-primary text-sm flex items-center justify-center gap-1">
              <Home className="w-3 h-3 text-muted-foreground" />
              {company.listingCount ?? 0}
            </div>
          </div>
          <div className="text-center">
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Deals</div>
            <div className="font-bold text-primary text-sm flex items-center justify-center gap-1">
              <Award className="w-3 h-3 text-accent" />
              {completedDeals ?? "—"}
            </div>
          </div>
        </div>

        {/* Agent count */}
        {company.agentCount != null && company.agentCount > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
            <Users className="w-3.5 h-3.5" />
            <span>{company.agentCount} professional agents</span>
          </div>
        )}

        {/* CTA */}
        <Button
          asChild
          variant="outline"
          size="sm"
          className="w-full mt-auto border-primary/20 text-primary hover:bg-primary hover:text-white transition-colors duration-200 group/btn"
        >
          <Link href={`/companies/${company.id}`}>
            View Profile
            <ArrowRight className="w-3.5 h-3.5 ml-2 group-hover/btn:translate-x-1 transition-transform duration-200" />
          </Link>
        </Button>
      </div>
    </motion.div>
  );
}
