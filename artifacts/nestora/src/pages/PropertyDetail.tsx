import { useState } from "react";
import { useRoute } from "wouter";
import { useGetProperty, useGetSimilarProperties } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { LocationBreadcrumb } from "@/components/locations/LocationBreadcrumb";
import { PropertyImageGallery } from "@/components/properties/PropertyImageGallery";
import { PriceFormatter } from "@/components/properties/PriceFormatter";
import { PropertyGrid } from "@/components/properties/PropertyGrid";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PageMeta } from "@/components/seo/PageMeta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import {
  BedDouble, Bath, Square, MapPin, Building, Phone, Mail,
  CheckCircle, Star, School, Hospital, MicVocal, Layers,
  Car, Calendar, Compass, Sofa, ShieldCheck, Eye,
  Heart, Share2, Printer, ShoppingBag, Calculator,
  TrendingUp, DollarSign, PercentIcon, Clock,
} from "lucide-react";
import { formatArea, convertSqftToKatha } from "@/lib/formatters";

// ── Nearby places by area keyword ────────────────────────────────────────────
const NEARBY: Record<string, {
  schools: string[];
  hospitals: string[];
  mosques: string[];
  malls: string[];
}> = {
  Gulshan: {
    schools: ["American International School", "Scholastica", "Gulshan Bidyaniketan"],
    hospitals: ["Apollo Hospitals Dhaka", "Labaid Hospital Gulshan", "Square Hospitals"],
    mosques: ["Gulshan Azad Mosque", "DOHS Banani Mosque", "Gulshan Society Mosque"],
    malls: ["Gulshan Pink City", "Bashati Riviera", "North City Corporation Market"],
  },
  Banani: {
    schools: ["Banani Bidyaniketan", "Mastermind School", "Willes Little Flower School"],
    hospitals: ["Comfort Nursing Home", "IBN Sina Hospital Dhanmondi", "Ibn Sina Diagnostic"],
    mosques: ["Banani Central Mosque", "DOHS Banani Jame Masjid", "Road-11 Banani Mosque"],
    malls: ["Banani Hive", "Keari Banani", "The Container (11)"],
  },
  Dhanmondi: {
    schools: ["Dhanmondi Tutorial", "BRAC University", "Viqarunnisa Noon School"],
    hospitals: ["Popular Medical Centre", "Islamia Eye Hospital", "City Hospital"],
    mosques: ["Dhanmondi Jame Mosque", "Satmasjid Road Mosque", "Road-6 Mosque"],
    malls: ["Shimanto Shambhar", "Dhaka City Corporation Market", "Dhanmondi Hawker's Market"],
  },
  Bashundhara: {
    schools: ["NSU School", "Bashundhara Residential Model School", "BRAC School"],
    hospitals: ["Bashundhara Ad-Din Hospital", "Medinova Medical Services", "Square Diagnostics"],
    mosques: ["Block-A Central Mosque", "Bashundhara Jamia Mosque", "Block-D Mosque"],
    malls: ["Bashundhara City (Jamuna Future Park nearby)", "Aarong Bashundhara", "Rangs Properties Mart"],
  },
  Uttara: {
    schools: ["Milestone School", "Rajuk Uttara Model College", "Holy Cross Girls School"],
    hospitals: ["Uttara Modern Medical College", "NU Diagnostic", "Delta Medical Center"],
    mosques: ["Uttara Central Mosque", "Sector-7 Mosque", "Azampur Mosque"],
    malls: ["Uttara Bazar", "Azampur Shopping Complex", "Pacific Jeans Outlet"],
  },
  Baridhara: {
    schools: ["American Embassy School", "Sunbeams School", "Baridhara Scholar School"],
    hospitals: ["Modern Diagnostic Center", "Apollo Dhaka", "United Hospital"],
    mosques: ["Baridhara DOHS Mosque", "Block-J Mosque", "Vatara Mosque"],
    malls: ["United City Complex", "Baridhara Commercial Area", "Nirtingale Shopping"],
  },
  Mirpur: {
    schools: ["Mirpur Bangla School", "Pallabi School & College", "MIST School"],
    hospitals: ["National Heart Foundation", "BIRDEM", "Mirpur General Hospital"],
    mosques: ["Mirpur Baitul Mukarram", "Section-10 Mosque", "Senpara Mosque"],
    malls: ["Mirpur Shopping Centre", "Mouchak Market Mirpur", "Section-10 Commercial"],
  },
};

function getNearby(locationName?: string) {
  if (!locationName) return null;
  for (const key of Object.keys(NEARBY)) {
    if (locationName.toLowerCase().includes(key.toLowerCase())) return NEARBY[key];
  }
  return null;
}

// ── Animated fade-up helper ───────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.07, ease: "easeOut" as const },
  }),
};

// ── Mortgage Calculator (placeholder) ────────────────────────────────────────
function MortgageCalculator({ price }: { price: number }) {
  const [down, setDown] = useState(20);
  const [years, setYears] = useState(20);
  const [rate, setRate] = useState(9);

  const loanAmount = price * (1 - down / 100);
  const monthly = loanAmount > 0 && rate > 0 && years > 0
    ? (loanAmount * (rate / 100 / 12)) / (1 - Math.pow(1 + rate / 100 / 12, -years * 12))
    : 0;

  const formatBdt = (n: number) => {
    if (n >= 10000000) return `৳ ${(n / 10000000).toFixed(2)} Cr`;
    if (n >= 100000) return `৳ ${(n / 100000).toFixed(2)} Lac`;
    return `৳ ${n.toLocaleString()}`;
  };

  return (
    <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
          <Calculator className="w-4.5 h-4.5 text-accent" />
        </div>
        <h3 className="font-serif text-lg font-bold text-primary">Mortgage Calculator</h3>
      </div>

      <div className="space-y-4 mb-5">
        <div>
          <label className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
            <span className="flex items-center gap-1"><PercentIcon className="w-3 h-3" /> Down Payment</span>
            <span className="font-semibold text-primary">{down}%</span>
          </label>
          <input
            type="range" min={5} max={50} step={5} value={down}
            onChange={e => setDown(Number(e.target.value))}
            className="w-full h-1.5 accent-accent rounded-full cursor-pointer"
            aria-label={`Down payment: ${down}%`}
          />
        </div>
        <div>
          <label className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Loan Period</span>
            <span className="font-semibold text-primary">{years} years</span>
          </label>
          <input
            type="range" min={5} max={30} step={5} value={years}
            onChange={e => setYears(Number(e.target.value))}
            className="w-full h-1.5 accent-accent rounded-full cursor-pointer"
            aria-label={`Loan period: ${years} years`}
          />
        </div>
        <div>
          <label className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
            <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Interest Rate</span>
            <span className="font-semibold text-primary">{rate}%</span>
          </label>
          <input
            type="range" min={6} max={15} step={0.5} value={rate}
            onChange={e => setRate(Number(e.target.value))}
            className="w-full h-1.5 accent-accent rounded-full cursor-pointer"
            aria-label={`Interest rate: ${rate}%`}
          />
        </div>
      </div>

      <div className="bg-primary rounded-xl p-4 text-white">
        <div className="text-xs text-white/60 mb-1 flex items-center gap-1">
          <DollarSign className="w-3 h-3" /> Estimated Monthly Payment
        </div>
        <div className="text-2xl font-bold font-serif">
          {formatBdt(Math.round(monthly))}
        </div>
        <div className="text-xs text-white/50 mt-2">
          Loan: {formatBdt(Math.round(loanAmount))} · {years} yrs · {rate}% p.a.
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground mt-3 leading-relaxed">
        * Indicative estimate only. Actual payments vary by bank and eligibility. Consult a financial adviser.
      </p>
    </div>
  );
}

// ── Loading skeleton ──────────────────────────────────────────────────────────
function DetailSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <Skeleton className="h-5 w-1/3 mb-6 rounded-full" />
        <Skeleton className="w-full aspect-[21/9] rounded-2xl mb-10" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-5">
            <Skeleton className="h-10 w-3/4 rounded-xl" />
            <Skeleton className="h-5 w-1/2 rounded-full" />
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-1">
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function PropertyDetail() {
  const [, params] = useRoute("/properties/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  const [saved, setSaved] = useState(false);

  const { data: property, isLoading } = useGetProperty(id, {
    query: { enabled: !!id, queryKey: ["getProperty", id] },
  });

  const { data: similarProperties } = useGetSimilarProperties(id, {
    query: { enabled: !!id, queryKey: ["getSimilarProperties", id] },
  });

  if (isLoading) return <DetailSkeleton />;

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <PageMeta title="Property Not Found" />
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-serif text-primary mb-2">Property Not Found</h1>
            <p className="text-muted-foreground">This property doesn't exist or has been removed.</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const breadcrumbItems = [
    ...(property.location
      ? [{ label: property.location.name, href: `/locations/${property.location.id}` }]
      : []),
    { label: property.type, href: `/${property.purpose === "buy" ? "buy" : "rent"}?type=${property.type}` },
    { label: property.title },
  ];

  const nearby = getNearby(property.location?.name ?? property.address ?? "");
  const hasMap = property.latitude != null && property.longitude != null;
  const propertyCode = `NST-${String(property.id).padStart(5, "0")}`;

  const details = [
    property.floor != null && { icon: Layers, label: "Floor", value: `${property.floor}${property.totalFloors ? ` / ${property.totalFloors}` : ""}` },
    property.facing && { icon: Compass, label: "Facing", value: property.facing },
    property.furnished && { icon: Sofa, label: "Furnished", value: property.furnished.replace(/_/g, " ") },
    property.parkingSpots != null && { icon: Car, label: "Parking", value: `${property.parkingSpots} spot${property.parkingSpots !== 1 ? "s" : ""}` },
    property.yearBuilt != null && { icon: Calendar, label: "Year Built", value: String(property.yearBuilt) },
    property.viewCount != null && { icon: Eye, label: "Views", value: property.viewCount.toLocaleString() },
  ].filter(Boolean) as { icon: typeof Layers; label: string; value: string }[];

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: property.title, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href).catch(() => {});
    }
  };

  const handlePrint = () => window.print();

  const primaryImage = property.images?.find(i => i.isPrimary)?.url || property.images?.[0]?.url;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0"
    >
      <PageMeta
        title={property.title}
        description={property.description || `${property.type} ${property.purpose === "buy" ? "for sale" : "for rent"} in ${property.location?.name || "Dhaka"}`}
        image={primaryImage}
        url={`/properties/${property.id}`}
        type="article"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "RealEstateListing",
          "name": property.title,
          "description": property.description,
          "url": `https://nestora.replit.app/properties/${property.id}`,
          "image": primaryImage,
          "address": {
            "@type": "PostalAddress",
            "streetAddress": property.address,
            "addressLocality": property.location?.name,
            "addressCountry": "BD",
          },
          "offers": {
            "@type": "Offer",
            "price": property.price,
            "priceCurrency": "BDT",
          },
        }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Breadcrumb */}
        <div className="container mx-auto px-4 py-5">
          <LocationBreadcrumb items={breadcrumbItems} />
        </div>

        {/* Image Gallery */}
        <div className="container mx-auto px-4 mb-8">
          <PropertyImageGallery images={property.images || []} title={property.title} />
        </div>

        <div className="container mx-auto px-4 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

            {/* ── Left: Main content ────────────────────────────────────── */}
            <div className="lg:col-span-2 space-y-10">

              {/* Header */}
              <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0}>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <Badge className="bg-primary/10 text-primary border-none uppercase tracking-wider text-xs font-semibold px-3 py-1">
                        For {property.purpose === "buy" ? "Sale" : "Rent"}
                      </Badge>
                      {property.featured && (
                        <Badge className="bg-accent/10 text-accent border-none uppercase tracking-wider text-xs font-semibold px-3 py-1 flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-accent" aria-hidden="true" />
                          Featured
                        </Badge>
                      )}
                      {property.verified && (
                        <Badge className="bg-emerald-50 text-emerald-700 border-none uppercase tracking-wider text-xs font-semibold px-3 py-1 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-serif font-bold text-primary leading-tight mb-2">
                      {property.title}
                    </h1>
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="w-4 h-4 mr-1.5 shrink-0" aria-hidden="true" />
                      <span className="text-base">
                        {property.address ? `${property.address}, ` : ""}
                        {property.location?.name}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <PriceFormatter
                      price={property.price}
                      unit={property.priceUnit}
                      className="text-3xl md:text-4xl font-semibold text-primary block"
                    />
                    {property.purpose === "rent" && (
                      <span className="text-sm text-muted-foreground">per month</span>
                    )}
                  </div>
                </div>

                {/* Share / Save / Print action bar */}
                <div className="flex items-center gap-2 flex-wrap mt-5 pt-5 border-t border-border">
                  <button
                    onClick={() => setSaved(s => !s)}
                    aria-label={saved ? "Remove from saved" : "Save property"}
                    aria-pressed={saved}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent ${
                      saved
                        ? "bg-red-50 border-red-200 text-red-600"
                        : "bg-white border-border text-primary hover:border-primary/30 hover:bg-secondary"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
                    {saved ? "Saved" : "Save"}
                  </button>
                  <button
                    onClick={handleShare}
                    aria-label="Share this property"
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border border-border text-primary bg-white hover:border-primary/30 hover:bg-secondary transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                  <button
                    onClick={handlePrint}
                    aria-label="Print property details"
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border border-border text-primary bg-white hover:border-primary/30 hover:bg-secondary transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <Printer className="w-4 h-4" />
                    Print
                  </button>
                  <span className="ml-auto text-xs font-mono text-muted-foreground bg-secondary px-3 py-1.5 rounded-full border border-border/50">
                    {propertyCode}
                  </span>
                </div>

                {/* Key stats row */}
                <div className="flex flex-wrap gap-6 py-6 border-b border-border mt-6">
                  {property.bedrooms != null && (
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-secondary flex items-center justify-center" aria-hidden="true">
                        <BedDouble className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-xl font-bold text-primary">{property.bedrooms}</div>
                        <div className="text-xs text-muted-foreground">Bedrooms</div>
                      </div>
                    </div>
                  )}
                  {property.bathrooms != null && (
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-secondary flex items-center justify-center" aria-hidden="true">
                        <Bath className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-xl font-bold text-primary">{property.bathrooms}</div>
                        <div className="text-xs text-muted-foreground">Bathrooms</div>
                      </div>
                    </div>
                  )}
                  {property.area != null && (
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-secondary flex items-center justify-center" aria-hidden="true">
                        <Square className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-xl font-bold text-primary">{formatArea(property.area)}</div>
                        <div className="text-xs text-muted-foreground">{convertSqftToKatha(property.area)}</div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Property details grid */}
              {details.length > 0 && (
                <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1}>
                  <h2 className="text-2xl font-serif font-semibold text-primary mb-5">Property Overview</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {/* Always-shown overview items */}
                    <div className="bg-secondary rounded-xl p-4 border border-border/50">
                      <div className="text-xs text-muted-foreground mb-0.5">Property Type</div>
                      <div className="font-semibold text-primary text-sm capitalize">{property.type}</div>
                    </div>
                    <div className="bg-secondary rounded-xl p-4 border border-border/50">
                      <div className="text-xs text-muted-foreground mb-0.5">Listing Type</div>
                      <div className="font-semibold text-primary text-sm">{property.purpose === "buy" ? "For Sale" : "For Rent"}</div>
                    </div>
                    {property.status && (
                      <div className="bg-secondary rounded-xl p-4 border border-border/50">
                        <div className="text-xs text-muted-foreground mb-0.5">Status</div>
                        <div className="font-semibold text-primary text-sm capitalize">{property.status}</div>
                      </div>
                    )}
                    {details.map(({ icon: Icon, label, value }) => (
                      <div key={label} className="bg-secondary rounded-xl p-4 flex items-center gap-3 border border-border/50">
                        <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shadow-sm shrink-0" aria-hidden="true">
                          <Icon className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground mb-0.5">{label}</div>
                          <div className="font-semibold text-primary text-sm capitalize">{value}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Description */}
              <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2}>
                <h2 className="text-2xl font-serif font-semibold text-primary mb-4">About This Property</h2>
                <div className="text-muted-foreground whitespace-pre-line leading-relaxed text-[15px]">
                  {property.description || "No description provided for this property."}
                </div>
              </motion.div>

              {/* Amenities */}
              {property.amenities && property.amenities.length > 0 && (
                <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3}>
                  <h2 className="text-2xl font-serif font-semibold text-primary mb-5">Amenities &amp; Features</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {property.amenities.map((amenity, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.04 * idx, duration: 0.3 }}
                        className="flex items-center gap-2.5 bg-secondary px-4 py-3 rounded-xl border border-border/50 hover:border-accent/30 hover:bg-accent/5 transition-colors duration-200"
                      >
                        <CheckCircle className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                        <span className="text-primary font-medium text-sm">{amenity}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Floor Plan */}
              <motion.div variants={fadeUp} initial="hidden" animate="show" custom={4}>
                <h2 className="text-2xl font-serif font-semibold text-primary mb-5">Floor Plan</h2>
                <div className="border-2 border-dashed border-border rounded-2xl p-10 flex flex-col items-center justify-center text-center bg-secondary/50 hover:bg-secondary transition-colors duration-200 cursor-pointer group">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-border flex items-center justify-center mb-4 shadow-sm group-hover:shadow-md transition-shadow" aria-hidden="true">
                    <Layers className="w-8 h-8 text-primary/40" />
                  </div>
                  <h3 className="font-semibold text-primary mb-1.5">Floor Plan Available on Request</h3>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    Contact the agent to receive detailed architectural floor plans for this property.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-5 border-primary/20 text-primary hover:bg-primary hover:text-white transition-colors focus:ring-2 focus:ring-accent"
                  >
                    Request Floor Plan
                  </Button>
                </div>
              </motion.div>

              {/* Map */}
              <motion.div variants={fadeUp} initial="hidden" animate="show" custom={5}>
                <h2 className="text-2xl font-serif font-semibold text-primary mb-5">Location &amp; Map</h2>
                <div className="rounded-2xl overflow-hidden border border-border shadow-sm">
                  {hasMap ? (
                    <iframe
                      title={`Map for ${property.title}`}
                      width="100%"
                      height="340"
                      loading="lazy"
                      className="block"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${property.longitude! - 0.015},${property.latitude! - 0.01},${property.longitude! + 0.015},${property.latitude! + 0.01}&layer=mapnik&marker=${property.latitude},${property.longitude}`}
                    />
                  ) : (
                    <div className="h-64 bg-secondary flex flex-col items-center justify-center text-center gap-3">
                      <MapPin className="w-10 h-10 text-muted-foreground/40" aria-hidden="true" />
                      <div>
                        <p className="font-medium text-primary">{property.address}</p>
                        <p className="text-sm text-muted-foreground">{property.location?.name}</p>
                      </div>
                    </div>
                  )}
                </div>
                {property.address && (
                  <p className="text-sm text-muted-foreground mt-3 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    {property.address}
                    {property.location ? `, ${property.location.name}` : ""}
                  </p>
                )}
              </motion.div>

              {/* Nearby Places */}
              {nearby && (
                <motion.div variants={fadeUp} initial="hidden" animate="show" custom={6}>
                  <h2 className="text-2xl font-serif font-semibold text-primary mb-5">Nearby Places</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    {/* Schools */}
                    <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center" aria-hidden="true">
                          <School className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="font-semibold text-blue-900">Schools &amp; Colleges</h3>
                      </div>
                      <ul className="space-y-2.5" aria-label="Nearby schools">
                        {nearby.schools.map((s) => (
                          <li key={s} className="flex items-start gap-2 text-sm text-blue-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" aria-hidden="true" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Hospitals */}
                    <div className="bg-red-50 rounded-2xl p-5 border border-red-100">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-9 h-9 bg-red-500 rounded-xl flex items-center justify-center" aria-hidden="true">
                          <Hospital className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="font-semibold text-red-900">Hospitals &amp; Clinics</h3>
                      </div>
                      <ul className="space-y-2.5" aria-label="Nearby hospitals">
                        {nearby.hospitals.map((h) => (
                          <li key={h} className="flex items-start gap-2 text-sm text-red-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" aria-hidden="true" />
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Mosques */}
                    <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-100">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center" aria-hidden="true">
                          <MicVocal className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="font-semibold text-emerald-900">Mosques</h3>
                      </div>
                      <ul className="space-y-2.5" aria-label="Nearby mosques">
                        {nearby.mosques.map((m) => (
                          <li key={m} className="flex items-start gap-2 text-sm text-emerald-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" aria-hidden="true" />
                            {m}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Shopping Malls */}
                    <div className="bg-purple-50 rounded-2xl p-5 border border-purple-100">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center" aria-hidden="true">
                          <ShoppingBag className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="font-semibold text-purple-900">Shopping &amp; Retail</h3>
                      </div>
                      <ul className="space-y-2.5" aria-label="Nearby shopping centres">
                        {nearby.malls.map((m) => (
                          <li key={m} className="flex items-start gap-2 text-sm text-purple-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" aria-hidden="true" />
                            {m}
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>
                </motion.div>
              )}
            </div>

            {/* ── Right: Sticky sidebar ────────────────────────────────── */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">

                {/* Contact card */}
                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  animate="show"
                  custom={0}
                  className="bg-white border border-border rounded-2xl p-6 shadow-sm"
                >
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-5">Contact Agent</p>

                  {property.agent ? (
                    <div className="flex items-center gap-4 mb-5 pb-5 border-b border-border">
                      <img
                        src={property.agent.photoUrl || "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=80"}
                        alt={property.agent.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-border shrink-0"
                      />
                      <div>
                        <h4 className="font-serif font-bold text-primary text-lg leading-tight">{property.agent.name}</h4>
                        {property.agent.verified && (
                          <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium mt-0.5">
                            <CheckCircle className="w-3 h-3" aria-hidden="true" />
                            Verified Agent
                          </div>
                        )}
                        {property.agent.rating != null && (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                            <Star className="w-3.5 h-3.5 fill-accent text-accent" aria-hidden="true" />
                            <span>{property.agent.rating.toFixed(1)}</span>
                          </div>
                        )}
                        {property.agent.experience != null && (
                          <div className="text-xs text-muted-foreground mt-0.5">{property.agent.experience} yrs experience</div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground mb-5">Contact the company directly.</p>
                  )}

                  {property.company && (
                    <div className="bg-secondary rounded-xl p-3.5 mb-5 flex items-center gap-3">
                      {property.company.logoUrl ? (
                        <img src={property.company.logoUrl} alt={property.company.name} className="w-10 h-10 object-contain rounded-lg border border-border shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0" aria-hidden="true">
                          <Building className="w-5 h-5 text-primary" />
                        </div>
                      )}
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Listed by</div>
                        <div className="font-semibold text-primary text-sm">{property.company.name}</div>
                        {property.company.verified && (
                          <div className="flex items-center gap-1 text-[10px] text-accent font-medium mt-0.5">
                            <CheckCircle className="w-2.5 h-2.5" aria-hidden="true" />
                            Verified Company
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <Button className="w-full bg-primary hover:bg-primary/90 text-white h-11 font-semibold focus:ring-2 focus:ring-accent focus:ring-offset-2">
                      <Phone className="w-4 h-4 mr-2" aria-hidden="true" />
                      Show Phone Number
                    </Button>
                    <Button variant="outline" className="w-full h-11 border-accent text-accent hover:bg-accent hover:text-primary font-semibold transition-colors focus:ring-2 focus:ring-accent focus:ring-offset-2">
                      <Mail className="w-4 h-4 mr-2" aria-hidden="true" />
                      Send Email
                    </Button>
                  </div>
                </motion.div>

                {/* Property ID card */}
                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  animate="show"
                  custom={1}
                  className="bg-primary rounded-2xl p-5 text-white"
                >
                  <p className="text-white/60 text-xs uppercase tracking-wider mb-1">Property ID</p>
                  <p className="font-mono text-sm font-semibold text-white/80 mb-5">{propertyCode}</p>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-white/60">Type</span>
                      <span className="font-medium capitalize">{property.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Purpose</span>
                      <span className="font-medium">{property.purpose === "buy" ? "For Sale" : "For Rent"}</span>
                    </div>
                    {property.bedrooms != null && (
                      <div className="flex justify-between">
                        <span className="text-white/60">Bedrooms</span>
                        <span className="font-medium">{property.bedrooms}</span>
                      </div>
                    )}
                    {property.bathrooms != null && (
                      <div className="flex justify-between">
                        <span className="text-white/60">Bathrooms</span>
                        <span className="font-medium">{property.bathrooms}</span>
                      </div>
                    )}
                    {property.area && (
                      <div className="flex justify-between">
                        <span className="text-white/60">Area</span>
                        <span className="font-medium">{formatArea(property.area)}</span>
                      </div>
                    )}
                    {property.furnished && (
                      <div className="flex justify-between">
                        <span className="text-white/60">Furnished</span>
                        <span className="font-medium capitalize">{property.furnished.replace(/_/g, " ")}</span>
                      </div>
                    )}
                    {property.status && (
                      <div className="flex justify-between">
                        <span className="text-white/60">Status</span>
                        <span className="font-medium capitalize">{property.status}</span>
                      </div>
                    )}
                    {property.yearBuilt && (
                      <div className="flex justify-between">
                        <span className="text-white/60">Year Built</span>
                        <span className="font-medium">{property.yearBuilt}</span>
                      </div>
                    )}
                  </div>
                </motion.div>

                {/* Mortgage Calculator */}
                {property.purpose === "buy" && (
                  <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2}>
                    <MortgageCalculator price={property.price} />
                  </motion.div>
                )}

              </div>
            </div>

          </div>
        </div>

        {/* ── Similar Properties ── */}
        {similarProperties && similarProperties.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-secondary py-16 mt-16 border-t border-border"
          >
            <div className="container mx-auto px-4">
              <SectionHeader
                title="Similar Properties"
                subtitle="More properties you may like"
              />
              <PropertyGrid properties={similarProperties} isLoading={false} />
            </div>
          </motion.div>
        )}
      </main>

      <Footer />
      <MobileNav />
    </motion.div>
  );
}
