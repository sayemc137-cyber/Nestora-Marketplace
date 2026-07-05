import { Link } from "wouter";
import { Property } from "@workspace/api-client-react";
import { BedDouble, Bath, Square, Star, MapPin, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PriceFormatter } from "./PriceFormatter";
import { formatArea } from "@/lib/formatters";
import { motion } from "framer-motion";

interface PropertyCardProps {
  property: Property;
  layout?: "grid" | "list";
}

export function PropertyCard({ property, layout = "grid" }: PropertyCardProps) {
  const isList = layout === "list";
  const primaryImage = property.images?.find(i => i.isPrimary)?.url || property.images?.[0]?.url || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group bg-white rounded-xl border border-border overflow-hidden hover:shadow-xl transition-all duration-300 ${isList ? "flex flex-col sm:flex-row" : "flex flex-col"}`}
      data-testid={`card-property-${property.id}`}
    >
      {/* Image Container */}
      <div className={`relative overflow-hidden ${isList ? "sm:w-72 shrink-0" : "w-full aspect-[4/3]"}`}>
        <img 
          src={primaryImage} 
          alt={property.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <Badge className="bg-primary/90 text-white backdrop-blur-sm border-none uppercase tracking-wider text-[10px] font-semibold px-2.5 py-1">
            {property.purpose === "buy" ? "For Sale" : "For Rent"}
          </Badge>
          {property.featured && (
            <Badge className="bg-accent text-primary border-none uppercase tracking-wider text-[10px] font-bold px-2.5 py-1 flex items-center gap-1">
              <Star className="w-3 h-3 fill-primary" />
              Featured
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <PriceFormatter 
            price={property.price} 
            unit={property.priceUnit} 
            className="text-2xl font-semibold text-primary" 
          />
        </div>

        <Link href={`/properties/${property.id}`} className="block group/link mb-2">
          <h3 className="font-serif text-lg font-semibold text-primary group-hover/link:text-accent transition-colors line-clamp-1" title={property.title}>
            {property.title}
          </h3>
        </Link>

        <div className="flex items-center text-muted-foreground text-sm mb-4 line-clamp-1" title={property.location?.name}>
          <MapPin className="w-4 h-4 mr-1 shrink-0" />
          {property.address ? `${property.address}, ` : ""}{property.location?.name}
        </div>

        {/* Amenities/Stats */}
        <div className="flex items-center gap-4 text-sm text-primary/80 mt-auto pt-4 border-t border-border">
          {property.bedrooms != null && (
            <div className="flex items-center gap-1.5" title="Bedrooms">
              <BedDouble className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">{property.bedrooms}</span>
            </div>
          )}
          {property.bathrooms != null && (
            <div className="flex items-center gap-1.5" title="Bathrooms">
              <Bath className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">{property.bathrooms}</span>
            </div>
          )}
          {property.area != null && (
            <div className="flex items-center gap-1.5 ml-auto" title="Area">
              <Square className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">{formatArea(property.area)}</span>
            </div>
          )}
        </div>
        
        {/* Company/Agent Footer */}
        {(property.company || property.verified) && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50 text-xs">
            {property.company && (
              <span className="font-medium text-muted-foreground truncate pr-2">
                {property.company.name}
              </span>
            )}
            {property.verified && (
              <span className="flex items-center gap-1 text-accent font-medium ml-auto shrink-0">
                <CheckCircle className="w-3.5 h-3.5" />
                Verified
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
