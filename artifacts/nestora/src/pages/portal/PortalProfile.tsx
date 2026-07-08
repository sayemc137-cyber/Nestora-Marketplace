import { useState } from "react";
import { useGetCompany } from "@workspace/api-client-react";
import { PortalLayout } from "@/layouts/PortalLayout";
import { PageMeta } from "@/components/seo/PageMeta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  Save, Camera, CheckCircle, Globe, Phone, Mail,
  MapPin, Facebook, Linkedin, Building2, Shield,
  FileText, Calendar,
} from "lucide-react";

const COMPANY_ID = 1;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-6">
      <h3 className="font-semibold text-primary mb-5 pb-3 border-b border-border/60 text-sm">{title}</h3>
      {children}
    </div>
  );
}

function Field({
  label, icon: Icon, value, onChange, type = "text", placeholder, hint, readOnly,
}: {
  label: string; icon?: React.ElementType; value: string; onChange?: (v: string) => void;
  type?: string; placeholder?: string; hint?: string; readOnly?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-muted-foreground">{label}</label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
        )}
        <Input
          type={type}
          value={value}
          onChange={e => onChange?.(e.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
          className={`text-sm ${Icon ? "pl-10" : ""} ${readOnly ? "bg-secondary cursor-not-allowed" : ""}`}
        />
      </div>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function PortalProfile() {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const { data: company, isLoading } = useGetCompany(COMPANY_ID, {
    query: { queryKey: ["portalCompany"] },
  });

  const [form, setForm] = useState({
    name: "", tagline: "", description: "",
    licenseNumber: "", phone: "", email: "",
    website: "", facebook: "", linkedin: "",
    address: "", established: "",
  });

  const [initialized, setInitialized] = useState(false);

  if (company && !initialized) {
    setForm({
      name: company.name ?? "",
      tagline: "",
      description: company.description ?? "",
      licenseNumber: "",
      phone: company.phone ?? "",
      email: company.email ?? "",
      website: company.website ?? "",
      facebook: (company as unknown as { facebook?: string }).facebook ?? "",
      linkedin: (company as unknown as { linkedin?: string }).linkedin ?? "",
      address: company.address ?? "",
      established: company.established ? String(company.established) : "",
    });
    setInitialized(true);
  }

  const set = (k: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    toast({ title: "Profile updated", description: "Your company profile has been saved." });
  };

  if (isLoading) {
    return (
      <PortalLayout title="Company Profile">
        <div className="space-y-4 max-w-4xl">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
        </div>
      </PortalLayout>
    );
  }

  return (
    <PortalLayout title="Company Profile">
      <PageMeta title="Company Profile – Nestora Portal" />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-primary">Company Profile</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage your public company page and business information.</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="bg-primary text-white hover:bg-primary/90 gap-2">
          <Save className="w-4 h-4" />
          {saving ? "Saving…" : "Save Changes"}
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr,300px] gap-6 max-w-5xl">
        <div className="space-y-6">

          {/* Cover + Logo */}
          <div className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden">
            {/* Cover */}
            <div className="relative h-36 bg-gradient-to-r from-primary via-primary/80 to-accent/40 group cursor-pointer">
              {company?.coverUrl && (
                <img src={company.coverUrl} alt="Company cover" className="absolute inset-0 w-full h-full object-cover" />
              )}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                <div className="flex items-center gap-2 text-white text-sm font-medium bg-black/50 px-4 py-2 rounded-full">
                  <Camera className="w-4 h-4" />
                  Change Cover Photo
                </div>
              </div>
            </div>

            {/* Logo */}
            <div className="px-6 pb-6">
              <div className="relative -mt-10 mb-4 inline-block group cursor-pointer">
                <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-lg bg-white overflow-hidden">
                  {company?.logoUrl ? (
                    <img src={company.logoUrl} alt="Company logo" className="w-full h-full object-contain p-1" />
                  ) : (
                    <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                      <Building2 className="w-8 h-8 text-primary/40" />
                    </div>
                  )}
                </div>
                <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-serif font-bold text-primary">{form.name || company?.name}</h3>
                {company?.verified && (
                  <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 gap-1">
                    <CheckCircle className="w-3 h-3" /> Verified
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                ID: NST-C-{String(COMPANY_ID).padStart(5, "0")}
              </p>
            </div>
          </div>

          {/* Basic info */}
          <Section title="Business Information">
            <div className="space-y-4">
              <Field label="Company Name" value={form.name} onChange={set("name")} placeholder="Official company name" />
              <Field label="Tagline" value={form.tagline} onChange={set("tagline")} placeholder="A short tagline for your brand" />
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-muted-foreground">Company Description</label>
                <textarea
                  value={form.description}
                  onChange={e => set("description")(e.target.value)}
                  placeholder="Tell potential clients about your company, history, and expertise..."
                  rows={5}
                  className="w-full text-sm border border-input rounded-xl px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-accent/50 bg-background transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="License Number" icon={FileText} value={form.licenseNumber} onChange={set("licenseNumber")} placeholder="REG-XXXX-XXXX" hint="REHAB / RAJUK license" />
                <Field label="Established Year" icon={Calendar} value={form.established} onChange={set("established")} type="number" placeholder="e.g. 2008" />
              </div>
            </div>
          </Section>

          {/* Contact */}
          <Section title="Contact Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Phone" icon={Phone} value={form.phone} onChange={set("phone")} placeholder="+880 1XXX-XXXXXX" type="tel" />
              <Field label="Email" icon={Mail} value={form.email} onChange={set("email")} placeholder="info@company.com" type="email" />
              <div className="md:col-span-2">
                <Field label="Office Address" icon={MapPin} value={form.address} onChange={set("address")} placeholder="Road No, Sector, Area, Dhaka" />
              </div>
            </div>
          </Section>

          {/* Social & Web */}
          <Section title="Online Presence">
            <div className="space-y-4">
              <Field label="Website" icon={Globe} value={form.website} onChange={set("website")} placeholder="https://www.company.com" type="url" />
              <Field label="Facebook" icon={Facebook} value={form.facebook} onChange={set("facebook")} placeholder="https://facebook.com/yourpage" type="url" />
              <Field label="LinkedIn" icon={Linkedin} value={form.linkedin} onChange={set("linkedin")} placeholder="https://linkedin.com/company/yourcompany" type="url" />
            </div>
          </Section>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Verification status */}
          <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-5">
            <h3 className="font-semibold text-primary mb-4 text-sm">Verification Status</h3>
            <div className={`flex items-center gap-3 p-3 rounded-xl ${company?.verified ? "bg-emerald-50 border border-emerald-200" : "bg-amber-50 border border-amber-200"}`}>
              <Shield className={`w-5 h-5 ${company?.verified ? "text-emerald-600" : "text-amber-500"}`} />
              <div>
                <p className={`text-sm font-semibold ${company?.verified ? "text-emerald-800" : "text-amber-800"}`}>
                  {company?.verified ? "Verified Company" : "Verification Pending"}
                </p>
                <p className={`text-xs mt-0.5 ${company?.verified ? "text-emerald-600" : "text-amber-600"}`}>
                  {company?.verified ? "Your company is visible on the marketplace." : "Submit your license documents to get verified."}
                </p>
              </div>
            </div>
            {!company?.verified && (
              <Button variant="outline" size="sm" className="w-full mt-3 text-sm">
                Submit Verification Request
              </Button>
            )}
          </div>

          {/* Quick stats */}
          <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-5">
            <h3 className="font-semibold text-primary mb-4 text-sm">Company Stats</h3>
            <div className="space-y-3 text-sm">
              {[
                { label: "Total Listings", value: company?.listingCount ?? 0 },
                { label: "Active Agents", value: company?.agentCount ?? 0 },
                { label: "Years in Business", value: company?.established ? new Date().getFullYear() - company.established : "—" },
                { label: "Rating", value: company?.rating ? `${company.rating.toFixed(1)} / 5.0` : "—" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-semibold text-primary">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Public page link */}
          <div className="bg-primary rounded-2xl p-5 text-white">
            <p className="text-white/60 text-xs uppercase tracking-wider mb-2">Public Profile</p>
            <p className="text-sm font-medium mb-4">Your company page is live and visible to buyers.</p>
            <Button variant="secondary" size="sm" asChild className="w-full gap-2 bg-white text-primary hover:bg-white/90">
              <a href={`/companies/${COMPANY_ID}`} target="_blank" rel="noopener noreferrer">
                <Globe className="w-3.5 h-3.5" />
                View Public Page
              </a>
            </Button>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
