import { useState } from "react";
import { Link } from "wouter";
import { Property } from "@workspace/api-client-react";
import { BedDouble, Bath, Square, Star, MapPin, CheckCircle, Heart, Share2, Eye, GitCompare, Building, Calendar, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PriceFormatter } from "./PriceFormatter";
import { formatArea } from "@/lib/formatters";
import { motion } from "framer-motion";

interface PropertyCardProps {
  property: Property;
  layout?: "grid" | "list";
}

function formatPostedDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return `${Math.floor(diffDays / 30)}mo ago`;
}

export function PropertyCard({ property, layout = "grid" }: PropertyCardProps) {
  const isList = layout === "list";
  const primaryImage = property.images?.find(i => i.isPrimary)?.url
    || property.images?.[0]?.url
    || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80";
  const [imgLoaded, setImgLoaded] = useState(false);
  const [saved, setSaved] = useState(false);
  const propertyCode = `NST-${String(property.id).padStart(5, "0")}`;
  const postedDate = formatPostedDate((property as unknown as { createdAt?: string }).createdAt);

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({ title: property.title, url: window.location.origin + `/properties/${property.id}` }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.origin + `/properties/${property.id}`).catch(() => {});
    }
  };

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSaved(s => !s);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: isList ? 0 : -3 }}
      transition={{ duration: 0.3 }}
      className={`group bg-white rounded-2xl border border-border overflow-hidden hover:shadow-xl transition-all duration-300 ${isList ? "flex flex-col sm:flex-row" : "flex flex-col"}`}
      data-testid={`card-property-${property.id}`}
      aria-label={`${property.title}, ${property.purpose === "buy" ? "For Sale" : "For Rent"}`}
    >
      {/* Image Container */}
      <div className={`relative overflow-hidden shrink-0 ${isList ? "sm:w-72 aspect-[4/3] sm:aspect-auto" : "w-full aspect-[4/3]"}`}>
        {/* Skeleton */}
        {!imgLoaded && (
          <div className="absolute inset-0 bg-secondary animate-pulse" aria-hidden="true" />
        )}
        <img
          src={primaryImage}
          alt={property.title}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setImgLoaded(true)}
          loading="lazy"
        />

        {/* Dark overlay on hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" aria-hidden="true" />

        {/* Purpose + badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <Badge className="bg-primary/90 text-white backdrop-blur-sm border-none uppercase tracking-wider text-[10px] font-semibold px-2.5 py-1">
            {property.purpose === "buy" ? "For Sale" : "For Rent"}
          </Badge>
          {property.featured && (
            <Badge className="bg-accent text-primary border-none uppercase tracking-wider text-[10px] font-bold px-2.5 py-1 flex items-center gap-1">
              <Star className="w-3 h-3 fill-primary" aria-hidden="true" />
              Featured
            </Badge>
          )}
          {property.verified && (
            <Badge className="bg-emerald-600/90 text-white border-none uppercase tracking-wider text-[10px] font-semibold px-2.5 py-1 flex items-center gap-1 backdrop-blur-sm">
              <Shield className="w-3 h-3" aria-hidden="true" />
              Verified
            </Badge>
          )}
        </div>

        {/* Action overlay buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={handleSave}
            aria-label={saved ? "Remove from saved" : "Save property"}
            aria-pressed={saved}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent ${
              saved ? "bg-red-500 text-white" : "bg-white/95 text-primary hover:bg-red-50 hover:text-red-500"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
          </button>
          <button
            onClick={handleShare}
            aria-label="Share property"
            className="w-8 h-8 rounded-full bg-white/95 text-primary flex items-center justify-center shadow-md hover:bg-primary hover:text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
          <Link
            href={`/properties/${property.id}`}
            aria-label="Quick view property"
            onClick={e => e.stopPropagation()}
            className="w-8 h-8 rounded-full bg-white/95 text-primary flex items-center justify-center shadow-md hover:bg-primary hover:text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <Eye className="w-3.5 h-3.5" />
          </Link>
          <button
            aria-label="Compare property"
            className="w-8 h-8 rounded-full bg-white/95 text-primary flex items-center justify-center shadow-md hover:bg-primary hover:text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <GitCompare className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Company logo bottom-right */}
        {property.company?.logoUrl && (
          <div className="absolute bottom-3 right-3">
            <div className="w-9 h-9 rounded-lg bg-white/95 border border-white/20 shadow-md overflow-hidden p-1 backdrop-blur-sm">
              <img
                src={property.company.logoUrl}
                alt={property.company.name}
                className="w-full h-full object-contain"
                loading="lazy"
              />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Price + code row */}
        <div className="flex items-start justify-between mb-2 gap-2">
          <PriceFormatter
            price={property.price}
            unit={property.priceUnit}
            className="text-xl font-bold text-primary leading-tight"
          />
          <span className="text-[10px] font-mono text-muted-foreground shrink-0 bg-secondary px-1.5 py-0.5 rounded border border-border/50">
            {propertyCode}
          </span>
        </div>

        <Link href={`/properties/${property.id}`} className="block group/link mb-1">
          <h3
            className="font-serif text-base font-semibold text-primary group-hover/link:text-accent transition-colors line-clamp-1"
            title={property.title}
          >
            {property.title}
          </h3>
        </Link>

        <div className="flex items-center text-muted-foreground text-xs mb-3 line-clamp-1" title={property.location?.name}>
          <MapPin className="w-3.5 h-3.5 mr-1 shrink-0 text-accent/70" aria-hidden="true" />
          {property.address ? `${property.address}, ` : ""}{property.location?.name}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 text-sm text-primary/80 py-3 border-t border-b border-border">
          {property.bedrooms != null && (
            <div className="flex items-center gap-1.5" title={`${property.bedrooms} Bedrooms`}>
              <BedDouble className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
              <span className="font-medium text-xs">{property.bedrooms}</span>
            </div>
          )}
          {property.bathrooms != null && (
            <div className="flex items-center gap-1.5" title={`${property.bathrooms} Bathrooms`}>
              <Bath className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
              <span className="font-medium text-xs">{property.bathrooms}</span>
            </div>
          )}
          {property.area != null && (
            <div className="flex items-center gap-1.5 ml-auto" title={`${formatArea(property.area)}`}>
              <Square className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
              <span className="font-medium text-xs">{formatArea(property.area)}</span>
            </div>
          )}
        </div>

        {/* Footer: company + posted date + verified */}
        <div className="flex items-center justify-between mt-3 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {property.company && (
              <div className="flex items-center gap-1.5 min-w-0">
                {property.company.logoUrl ? (
                  <img
                    src={property.company.logoUrl}
                    alt=""
                    aria-hidden="true"
                    className="w-5 h-5 object-contain rounded"
                    loading="lazy"
                  />
                ) : (
                  <Building className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                )}
                <span className="text-xs text-muted-foreground truncate font-medium">{property.company.name}</span>
              </div>
            )}
            {property.verified && !property.company && (
              <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
                <CheckCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Verified
              </span>
            )}
          </div>
          {postedDate && (
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground shrink-0">
              <Calendar className="w-3 h-3" aria-hidden="true" />
              {postedDate}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
