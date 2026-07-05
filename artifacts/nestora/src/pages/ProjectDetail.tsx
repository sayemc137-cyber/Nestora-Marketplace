import { useRoute } from "wouter";
import { useGetProject } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { LocationBreadcrumb } from "@/components/locations/LocationBreadcrumb";
import { PropertyImageGallery } from "@/components/properties/PropertyImageGallery";
import { PriceFormatter } from "@/components/properties/PriceFormatter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Building, Calendar, CheckCircle, Info } from "lucide-react";
import { motion } from "framer-motion";

export default function ProjectDetail() {
  const [, params] = useRoute("/projects/:id");
  const id = params?.id ? parseInt(params.id) : 0;

  const { data: project, isLoading } = useGetProject(id, { 
    query: { enabled: !!id, queryKey: ["getProject", id] } 
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Skeleton className="h-6 w-1/3 mb-6" />
          <Skeleton className="w-full aspect-[21/9] rounded-xl mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
            </div>
            <div className="lg:col-span-1">
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-serif text-primary mb-2">Project Not Found</h1>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const breadcrumbItems = [
    { label: "New Projects", href: "/new-projects" },
    ...(project.location ? [{ label: project.location.name, href: `/search?locationId=${project.location.id}` }] : []),
    { label: project.name }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pre_launch": return "bg-blue-600";
      case "under_construction": return "bg-orange-500";
      case "ready": return "bg-green-600";
      default: return "bg-primary";
    }
  };

  const images = [
    { id: 0, url: project.coverUrl || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1600&q=80", isPrimary: true },
    ...(project.images || []).map((url, i) => ({ id: i + 1, url, isPrimary: false }))
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-16 md:pb-0">
      <Navbar />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6">
          <LocationBreadcrumb items={breadcrumbItems} />
        </div>

        <div className="container mx-auto px-4 mb-8">
          <div className="rounded-2xl overflow-hidden shadow-sm">
            <PropertyImageGallery images={images} title={project.name} />
          </div>
        </div>

        <div className="container mx-auto px-4 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-10">
              {/* Header */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Badge className={`${getStatusColor(project.status)} text-white border-none uppercase tracking-wider text-xs font-semibold px-3 py-1`}>
                    {project.status.replace("_", " ")}
                  </Badge>
                  {project.featured && (
                    <Badge className="bg-accent/10 text-accent border-none uppercase tracking-wider text-xs font-semibold px-3 py-1">
                      Featured Project
                    </Badge>
                  )}
                </div>
                <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary leading-tight mb-4">
                  {project.name}
                </h1>
                <div className="flex items-center text-muted-foreground text-lg mb-6">
                  <MapPin className="w-5 h-5 mr-2 shrink-0" />
                  <span>{project.address ? `${project.address}, ` : ""}{project.location?.name}</span>
                </div>

                <div className="bg-secondary p-6 rounded-xl border border-border grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Starting Price</div>
                    {project.minPrice ? (
                      <PriceFormatter price={project.minPrice} className="text-xl font-semibold text-primary" />
                    ) : (
                      <span className="text-xl font-semibold text-primary">On Request</span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Project Type</div>
                    <div className="text-lg font-medium text-primary capitalize">{project.type || "Mixed Use"}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Total Units</div>
                    <div className="text-lg font-medium text-primary">{project.totalUnits || "TBA"}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Completion</div>
                    <div className="text-lg font-medium text-primary">
                      {project.completionDate ? new Date(project.completionDate).getFullYear() : "TBA"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h2 className="text-2xl font-serif font-semibold text-primary mb-4">About {project.name}</h2>
                <div className="prose max-w-none text-muted-foreground whitespace-pre-line leading-relaxed">
                  {project.description || "Project description coming soon."}
                </div>
              </div>

              {/* Amenities */}
              {project.amenities && project.amenities.length > 0 && (
                <div>
                  <h2 className="text-2xl font-serif font-semibold text-primary mb-4">Project Amenities</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {project.amenities.map((amenity, idx) => (
                      <div key={idx} className="flex items-center gap-3 bg-white p-3 rounded-lg border border-border">
                        <CheckCircle className="w-5 h-5 text-accent shrink-0" />
                        <span className="text-primary font-medium text-sm">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Developer Info */}
              {project.developer && (
                <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground uppercase tracking-wider mb-4 font-medium">
                    <Building className="w-4 h-4" />
                    Developed By
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded border border-border overflow-hidden bg-white shrink-0">
                      <img 
                        src={project.developer.logoUrl || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=150&q=80"} 
                        alt={project.developer.name}
                        className="w-full h-full object-contain p-1"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary text-lg">{project.developer.name}</h3>
                      {project.developer.verified && (
                        <div className="flex items-center text-xs text-accent font-medium mt-1">
                          <CheckCircle className="w-3.5 h-3.5 mr-1" /> Verified Developer
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Interest Form */}
              <div className="bg-primary text-primary-foreground rounded-xl p-6 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl" />
                
                <h3 className="text-2xl font-serif font-semibold mb-2">Register Interest</h3>
                <p className="text-primary-foreground/70 text-sm mb-6">
                  Get floor plans, pricing details, and priority access to inventory.
                </p>
                
                <form className="space-y-4 relative z-10" onSubmit={(e) => e.preventDefault()}>
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-white/90">Full Name</Label>
                    <Input id="name" placeholder="John Doe" className="bg-white/10 border-white/20 text-white placeholder:text-white/40 h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-white/90">Phone Number</Label>
                    <Input id="phone" placeholder="+880" className="bg-white/10 border-white/20 text-white placeholder:text-white/40 h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-white/90">Email Address</Label>
                    <Input id="email" type="email" placeholder="john@example.com" className="bg-white/10 border-white/20 text-white placeholder:text-white/40 h-11" />
                  </div>
                  <Button className="w-full bg-accent hover:bg-accent/90 text-primary h-12 text-lg font-semibold mt-2">
                    Request Details
                  </Button>
                  <p className="text-xs text-center text-white/50 mt-4 flex items-center justify-center gap-1">
                    <Info className="w-3 h-3" /> No commitment required
                  </p>
                </form>
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
      <MobileNav />
    </div>
  );
}
