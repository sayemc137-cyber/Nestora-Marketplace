import { ShieldCheck, BadgeCheck, Lock, HeadphonesIcon } from "lucide-react";
import { motion } from "framer-motion";

const PILLARS = [
  {
    icon: BadgeCheck,
    title: "Verified Listings",
    description: "Every property is manually reviewed and verified by our team of expert agents before going live.",
    color: "text-accent",
    bg: "bg-accent/10",
  },
  {
    icon: ShieldCheck,
    title: "Verified Companies",
    description: "All agencies on Nestora hold valid trade licences and pass our multi-step vetting process.",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    icon: Lock,
    title: "Secure Transactions",
    description: "Your personal data and enquiries are protected with bank-grade encryption and privacy standards.",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    icon: HeadphonesIcon,
    title: "Professional Support",
    description: "Our dedicated support team is available 7 days a week to guide you through every step.",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export function TrustSection() {
  return (
    <section className="py-20 bg-primary">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">
            Why Choose Nestora
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-white">
            Built on Trust &amp; Transparency
          </h2>
          <p className="text-white/60 mt-4 max-w-xl mx-auto">
            We hold ourselves to the highest standards so you can buy, rent, and invest with complete confidence.
          </p>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {PILLARS.map(({ icon: Icon, title, description, color, bg }) => (
            <motion.div
              key={title}
              variants={item}
              className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-2xl p-6 transition-all duration-300"
            >
              <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
              <p className="text-white/55 text-sm leading-relaxed">{description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
