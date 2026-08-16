import { useState, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import {
  useGetProperty, useCreateProperty, useUpdateProperty,
  useListLocations,
} from "@workspace/api-client-react";
import { PortalLayout } from "@/layouts/PortalLayout";
import { PageMeta } from "@/components/seo/PageMeta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Upload, X, GripVertical, Plus, Trash2,
  Image as ImageIcon, Save, Eye,
} from "lucide-react";
import { Link } from "wouter";

const PROPERTY_TYPES = ["apartment", "house", "villa", "duplex", "penthouse", "commercial", "plot", "studio"];
const FURNISHED_OPTS = ["furnished", "semi_furnished", "unfurnished"];
const FACING_OPTS = ["North", "South", "East", "West", "North-East", "North-West", "South-East", "South-West"];

const AMENITY_SUGGESTIONS = [
  "Swimming Pool", "Gym", "Lift/Elevator", "Generator Backup", "Security Guard",
  "CCTV", "Parking", "Rooftop", "Garden", "Intercom", "Kids Play Area",
  "Community Hall", "Prayer Room", "Balcony", "Central AC", "Solar Power",
];

interface FormImage {
  id: string;
  url: string;
  caption: string;
  isPrimary: boolean;
  file?: File;
}

interface FormState {
  title: string;
  description: string;
  type: string;
  purpose: "buy" | "rent";
  price: string;
  priceUnit: string;
  bedrooms: string;
  bathrooms: string;
  parkingSpots: string;
  area: string;
  floor: string;
  totalFloors: string;
  yearBuilt: string;
  furnished: string;
  facing: string;
  locationId: string;
  address: string;
  videoUrl: string;
  mapsUrl: string;
  amenities: string[];
  status: string;
}

const DEFAULT_FORM: FormState = {
  title: "", description: "", type: "apartment", purpose: "buy",
  price: "", priceUnit: "total", bedrooms: "", bathrooms: "",
  parkingSpots: "", area: "", floor: "", totalFloors: "",
  yearBuilt: "", furnished: "", facing: "", locationId: "",
  address: "", videoUrl: "", mapsUrl: "", amenities: [], status: "available",
};

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-6">
      <h3 className="font-semibold text-primary mb-5 pb-3 border-b border-border/60">{title}</h3>
      {children}
    </div>
  );
}

function FieldRow({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[220px,1fr] gap-3 items-start py-3 border-b border-border/40 last:border-0">
      <div className="pt-1">
        <label className="text-sm font-medium text-primary">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
      </div>
      <div>{children}</div>
    </div>
  );
}

export default function PortalPropertyForm() {
  const [, editParams] = useRoute("/portal/properties/:id/edit");
  const isEdit = !!editParams?.id;
  const propertyId = isEdit ? parseInt(editParams!.id) : 0;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [images, setImages] = useState<FormImage[]>([]);
  const [customAmenity, setCustomAmenity] = useState("");
  const [saving, setSaving] = useState(false);
  const [formLoaded, setFormLoaded] = useState(!isEdit);

  const { data: locations } = useListLocations({
    query: { queryKey: ["portalLocations"] },
  });

  const createMutation = useCreateProperty();
  const updateMutation = useUpdateProperty();

  useGetProperty(propertyId, {
    query: {
      enabled: isEdit && propertyId > 0,
      queryKey: ["portalProperty", propertyId],
      onSuccess: (p: { title: string; description?: string | null; type: string; purpose: string; price: number; priceUnit: string; bedrooms?: number | null; bathrooms?: number | null; parkingSpots?: number | null; area?: number | null; floor?: number | null; totalFloors?: number | null; yearBuilt?: number | null; furnished?: string | null; facing?: string | null; locationId?: number | null; address?: string | null; videoUrl?: string | null; amenities?: string[] | null; status?: string | null }) => {
        setForm({
          title: p.title,
          description: p.description ?? "",
          type: p.type,
          purpose: p.purpose as "buy" | "rent",
          price: String(p.price),
          priceUnit: p.priceUnit,
          bedrooms: p.bedrooms != null ? String(p.bedrooms) : "",
          bathrooms: p.bathrooms != null ? String(p.bathrooms) : "",
          parkingSpots: p.parkingSpots != null ? String(p.parkingSpots) : "",
          area: p.area != null ? String(p.area) : "",
          floor: p.floor != null ? String(p.floor) : "",
          totalFloors: p.totalFloors != null ? String(p.totalFloors) : "",
          yearBuilt: p.yearBuilt != null ? String(p.yearBuilt) : "",
          furnished: p.furnished ?? "",
          facing: p.facing ?? "",
          locationId: p.locationId != null ? String(p.locationId) : "",
          address: p.address ?? "",
          videoUrl: p.videoUrl ?? "",
          mapsUrl: "",
          amenities: p.amenities ?? [],
          status: p.status ?? "available",
        });
        setFormLoaded(true);
      },
    },
  });

  const set = (k: keyof FormState, v: string) => setForm(f => ({ ...f, [k]: v }));

  const toggleAmenity = (a: string) => {
    setForm(f => ({
      ...f,
      amenities: f.amenities.includes(a)
        ? f.amenities.filter(x => x !== a)
        : [...f.amenities, a],
    }));
  };

  const addCustomAmenity = () => {
    if (!customAmenity.trim()) return;
    setForm(f => ({ ...f, amenities: [...f.amenities, customAmenity.trim()] }));
    setCustomAmenity("");
  };

  const handleImageDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/"));
    addImageFiles(files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    addImageFiles(files);
  };

  const addImageFiles = (files: File[]) => {
    const newImgs: FormImage[] = files.map((file, i) => ({
      id: `local-${Date.now()}-${i}`,
      url: URL.createObjectURL(file),
      caption: "",
      isPrimary: images.length === 0 && i === 0,
      file,
    }));
    setImages(prev => [...prev, ...newImgs]);
  };

  const removeImage = (id: string) => setImages(prev => prev.filter(img => img.id !== id));
  const setPrimary = (id: string) => setImages(prev => prev.map(img => ({ ...img, isPrimary: img.id === id })));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.price) {
      toast({ title: "Required fields missing", description: "Title and price are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description || undefined,
        type: form.type as never,
        purpose: form.purpose as never,
        price: parseFloat(form.price),
        priceUnit: form.priceUnit as never,
        bedrooms: form.bedrooms ? parseInt(form.bedrooms) : undefined,
        bathrooms: form.bathrooms ? parseInt(form.bathrooms) : undefined,
        parkingSpots: form.parkingSpots ? parseInt(form.parkingSpots) : undefined,
        area: form.area ? parseFloat(form.area) : undefined,
        floor: form.floor ? parseInt(form.floor) : undefined,
        totalFloors: form.totalFloors ? parseInt(form.totalFloors) : undefined,
        yearBuilt: form.yearBuilt ? parseInt(form.yearBuilt) : undefined,
        furnished: (form.furnished as never) || undefined,
        facing: form.facing || undefined,
        locationId: form.locationId ? parseInt(form.locationId) : undefined,
        address: form.address || undefined,
        videoUrl: form.videoUrl || undefined,
        amenities: form.amenities.length ? form.amenities : undefined,
        status: form.status as never,
        companyId: 1,
      };
      if (isEdit) {
        await updateMutation.mutateAsync({ id: propertyId, data: payload });
        toast({ title: "Property updated", description: "Your changes have been saved." });
      } else {
        await createMutation.mutateAsync({ data: payload });
        toast({ title: "Property created", description: "Your new listing is live." });
        navigate("/portal/properties");
      }
    } catch {
      toast({ title: "Error", description: "Could not save property.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const title = isEdit ? "Edit Property" : "Add New Property";

  if (isEdit && !formLoaded) {
    return (
      <PortalLayout title={title}>
        <div className="space-y-4 max-w-4xl">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}
        </div>
      </PortalLayout>
    );
  }

  return (
    <PortalLayout title={title}>
      <PageMeta title={`${title} – Nestora Portal`} />

      <form onSubmit={handleSubmit} noValidate>
        {/* Page header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" asChild className="shrink-0">
            <Link href="/portal/properties" aria-label="Back to properties">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div className="flex-1">
            <h2 className="text-2xl font-serif font-bold text-primary">{title}</h2>
            {isEdit && <p className="text-sm text-muted-foreground mt-0.5">ID: NST-{String(propertyId).padStart(5, "0")}</p>}
          </div>
          <div className="flex items-center gap-2">
            {isEdit && (
              <Button variant="outline" size="sm" asChild className="gap-2">
                <a href={`/properties/${propertyId}`} target="_blank" rel="noopener noreferrer">
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </a>
              </Button>
            )}
            <Button type="submit" disabled={saving} className="bg-primary text-white hover:bg-primary/90 gap-2">
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : isEdit ? "Save Changes" : "Publish Listing"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr,340px] gap-6 max-w-6xl">
          {/* Left column */}
          <div className="space-y-6">

            {/* Basic Info */}
            <FormSection title="Basic Information">
              <FieldRow label="Property Title" required>
                <Input
                  value={form.title}
                  onChange={e => set("title", e.target.value)}
                  placeholder="e.g. Luxury 3-Bedroom Apartment in Gulshan-2"
                  className="text-sm"
                  required
                  aria-required="true"
                />
              </FieldRow>
              <FieldRow label="Description" hint="Min 100 characters recommended">
                <textarea
                  value={form.description}
                  onChange={e => set("description", e.target.value)}
                  placeholder="Describe the property, neighbourhood, unique features..."
                  rows={5}
                  className="w-full text-sm border border-input rounded-xl px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-accent/50 bg-background transition-colors"
                />
              </FieldRow>
              <FieldRow label="Listing Type" required>
                <div className="flex gap-3">
                  {["buy", "rent"].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => set("purpose", p as "buy" | "rent")}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${
                        form.purpose === p
                          ? "border-primary bg-primary text-white"
                          : "border-border text-primary hover:border-primary/40"
                      }`}
                    >
                      {p === "buy" ? "For Sale" : "For Rent"}
                    </button>
                  ))}
                </div>
              </FieldRow>
              <FieldRow label="Property Type" required>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {PROPERTY_TYPES.map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => set("type", t)}
                      className={`py-2 px-3 rounded-xl text-xs font-medium border-2 capitalize transition-all ${
                        form.type === t
                          ? "border-accent bg-accent/10 text-accent"
                          : "border-border text-muted-foreground hover:border-accent/40"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </FieldRow>
            </FormSection>

            {/* Price */}
            <FormSection title="Pricing">
              <FieldRow label="Price (BDT)" required>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">৳</span>
                    <Input
                      value={form.price}
                      onChange={e => set("price", e.target.value)}
                      placeholder="0"
                      type="number"
                      min={0}
                      className="pl-7 text-sm"
                      required
                    />
                  </div>
                  <select
                    value={form.priceUnit}
                    onChange={e => set("priceUnit", e.target.value)}
                    className="border border-input rounded-xl px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-accent/50"
                    aria-label="Price unit"
                  >
                    <option value="total">Total</option>
                    <option value="sqft">Per sqft</option>
                    <option value="sqyd">Per sqyd</option>
                    <option value="katha">Per Katha</option>
                    <option value="decimal">Per Decimal</option>
                    <option value="bigha">Per Bigha</option>
                  </select>
                </div>
              </FieldRow>
            </FormSection>

            {/* Property Details */}
            <FormSection title="Property Details">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: "Bedrooms", key: "bedrooms" as const, placeholder: "e.g. 3" },
                  { label: "Bathrooms", key: "bathrooms" as const, placeholder: "e.g. 2" },
                  { label: "Garage / Parking", key: "parkingSpots" as const, placeholder: "e.g. 1" },
                  { label: "Area (sqft)", key: "area" as const, placeholder: "e.g. 1800" },
                  { label: "Floor Number", key: "floor" as const, placeholder: "e.g. 5" },
                  { label: "Total Floors", key: "totalFloors" as const, placeholder: "e.g. 12" },
                  { label: "Year Built", key: "yearBuilt" as const, placeholder: "e.g. 2022" },
                ].map(({ label, key, placeholder }) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</label>
                    <Input
                      value={form[key]}
                      onChange={e => set(key, e.target.value)}
                      placeholder={placeholder}
                      type="number"
                      min={0}
                      className="text-sm"
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Furnished Status</label>
                  <select
                    value={form.furnished}
                    onChange={e => set("furnished", e.target.value)}
                    className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-accent/50"
                  >
                    <option value="">Select…</option>
                    {FURNISHED_OPTS.map(o => (
                      <option key={o} value={o}>{o.replace(/_/g, " ")}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Facing Direction</label>
                  <select
                    value={form.facing}
                    onChange={e => set("facing", e.target.value)}
                    className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-accent/50"
                  >
                    <option value="">Select…</option>
                    {FACING_OPTS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>
            </FormSection>

            {/* Amenities */}
            <FormSection title="Amenities & Features">
              <div className="flex flex-wrap gap-2 mb-4">
                {AMENITY_SUGGESTIONS.map(a => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAmenity(a)}
                    className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${
                      form.amenities.includes(a)
                        ? "bg-primary text-white border-primary"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-primary"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
              {form.amenities.filter(a => !AMENITY_SUGGESTIONS.includes(a)).map(a => (
                <Badge key={a} className="mr-2 mb-2 bg-accent/10 text-accent border-accent/20 gap-1">
                  {a}
                  <button type="button" onClick={() => toggleAmenity(a)} aria-label={`Remove ${a}`}>
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
              <div className="flex gap-2 mt-2">
                <Input
                  value={customAmenity}
                  onChange={e => setCustomAmenity(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addCustomAmenity())}
                  placeholder="Add custom amenity..."
                  className="text-sm h-8"
                />
                <Button type="button" variant="outline" size="sm" onClick={addCustomAmenity} className="gap-1 shrink-0 h-8">
                  <Plus className="w-3.5 h-3.5" /> Add
                </Button>
              </div>
            </FormSection>

            {/* Images */}
            <FormSection title="Photos & Media">
              {/* Drop zone */}
              <div
                onDrop={handleImageDrop}
                onDragOver={e => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:border-accent/50 hover:bg-accent/5 transition-all duration-200"
                role="button"
                tabIndex={0}
                aria-label="Upload images"
                onKeyDown={e => e.key === "Enter" && fileInputRef.current?.click()}
              >
                <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center mb-3">
                  <Upload className="w-6 h-6 text-primary/40" />
                </div>
                <p className="font-medium text-primary text-sm mb-1">Drag & drop photos here</p>
                <p className="text-xs text-muted-foreground">or click to browse · JPG, PNG, WebP · Max 10 images</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileInput}
                  aria-label="Select image files"
                />
              </div>

              {/* Image preview grid */}
              {images.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 mt-4">
                  {images.map((img, idx) => (
                    <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden border-2 border-border">
                      <img src={img.url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                      {img.isPrimary && (
                        <div className="absolute top-1.5 left-1.5 bg-accent text-primary text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                          Cover
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPrimary(img.id)}
                          title="Set as cover"
                          className="w-7 h-7 rounded-full bg-white/90 text-primary flex items-center justify-center hover:bg-white"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImage(img.id)}
                          title="Remove image"
                          className="w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
                        <GripVertical className="w-4 h-4 text-white drop-shadow" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Video + Maps URL */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5 pt-5 border-t border-border/60">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Video Tour URL</label>
                  <Input
                    value={form.videoUrl}
                    onChange={e => set("videoUrl", e.target.value)}
                    placeholder="https://youtube.com/..."
                    type="url"
                    className="text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Google Maps URL</label>
                  <Input
                    value={form.mapsUrl}
                    onChange={e => set("mapsUrl", e.target.value)}
                    placeholder="https://maps.google.com/..."
                    type="url"
                    className="text-sm"
                  />
                </div>
              </div>
            </FormSection>
          </div>

          {/* Right column - sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-5">
              <h3 className="font-semibold text-primary mb-4 text-sm">Listing Status</h3>
              <div className="space-y-2">
                {[
                  { v: "available", label: "Active / Available", color: "emerald" },
                  { v: "sold", label: "Mark as Sold", color: "slate" },
                  { v: "rented", label: "Mark as Rented", color: "blue" },
                  { v: "archived", label: "Archive (Hidden)", color: "gray" },
                ].map(({ v, label }) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => set("status", v)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${
                      form.status === v
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/30"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Location */}
            <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-5">
              <h3 className="font-semibold text-primary mb-4 text-sm">Location</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Area / Neighbourhood</label>
                  <select
                    value={form.locationId}
                    onChange={e => set("locationId", e.target.value)}
                    className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-accent/50"
                  >
                    <option value="">Select area…</option>
                    {locations?.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Full Address</label>
                  <Input
                    value={form.address}
                    onChange={e => set("address", e.target.value)}
                    placeholder="Road, Block, Sector..."
                    className="text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Save button repeat */}
            <Button type="submit" disabled={saving} className="w-full bg-primary text-white hover:bg-primary/90 gap-2 h-11">
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : isEdit ? "Save Changes" : "Publish Listing"}
            </Button>
          </div>
        </div>
      </form>
    </PortalLayout>
  );
}
