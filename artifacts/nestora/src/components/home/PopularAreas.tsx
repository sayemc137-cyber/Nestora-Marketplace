import { useGetStatsByLocation } from "@workspace/api-client-react";
import { Link } from "wouter";
import { MapPin, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { SectionHeader } from "@/components/ui/SectionHeader";

const AREA_META: Record<string, { image: string; avgPrice: string; slug: string }> = {
  Gulshan: {
    image: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80",
    avgPrice: "৳ 2.5 – 8 Cr",
    slug: "gulshan",
  },
  Banani: {
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80",
    avgPrice: "৳ 1.8 – 5 Cr",
    slug: "banani",
  },
  Dhanmondi: {
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
    avgPrice: "৳ 1.2 – 3 Cr",
    slug: "dhanmondi",
  },
  Bashundhara: {
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
    avgPrice: "৳ 80 Lac – 2 Cr",
    slug: "bashundhara",
  },
  Uttara: {
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    avgPrice: "৳ 60 Lac – 1.5 Cr",
    slug: "uttara",
  },
  Purbachal: {
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&q=80",
    avgPrice: "৳ 30 – 80 Lac",
    slug: "purbachal",
  },
  Baridhara: {
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80",
    avgPrice: "৳ 3 – 12 Cr",
    slug: "baridhara",
  },
  Mirpur: {
    image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80",
    avgPrice: "৳ 40 – 90 Lac",
    slug: "mirpur",
  },
};

const AREA_ORDER = ["Gulshan", "Banani", "Baridhara", "Dhanmondi", "Bashundhara", "Uttara", "Purbachal", "Mirpur"];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
};

export function PopularAreas() {
  const { data: statsByLocation } = useGetStatsByLocation();

  const countMap: Record<string, number> = {};
  if (statsByLocation) {
    for (const stat of statsByLocation) {
      const baseName = stat.locationName.replace(/ (District|Division|Area|R\/A|Sector \d+|DOHS|\d+)$/i, "").trim();
      countMap[baseName] = (countMap[baseName] ?? 0) + stat.propertyCount;
      countMap[stat.locationName] = (countMap[stat.locationName] ?? 0) + stat.propertyCount;
    }
  }

  const areas = AREA_ORDER.map((name) => ({
    name,
    meta: AREA_META[name],
    count: countMap[name] ?? 0,
  }));

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <SectionHeader
          title="Popular Areas in Bangladesh"
          subtitle="Explore prime neighbourhoods and find your perfect location"
        />

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          {areas.map(({ name, meta, count }) => (
            <motion.div key={name} variants={item}>
              <Link href={`/search?q=${name}`}>
                <div className="group relative rounded-2xl overflow-hidden cursor-pointer aspect-[3/4] sm:aspect-[4/5]">
                  <img
                    src={meta.image}
                    alt={name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/30 to-transparent transition-opacity duration-300" />

                  <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg md:text-xl font-bold text-white leading-tight mb-1">
                          {name}
                        </h3>
                        <div className="flex items-center gap-1 text-white/80 text-xs">
                          <MapPin className="w-3 h-3" />
                          <span>{count > 0 ? `${count} properties` : "Coming soon"}</span>
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-accent/20 backdrop-blur-sm border border-accent/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0 shrink-0">
                        <ArrowRight className="w-4 h-4 text-accent" />
                      </div>
                    </div>

                    <div className="mt-2 text-xs text-accent/90 font-medium opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                      Avg. {meta.avgPrice}
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
