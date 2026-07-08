import { useState } from "react";
import { Link } from "wouter";
import { useGetCompanyProperties, useDeleteProperty } from "@workspace/api-client-react";
import { PortalLayout } from "@/layouts/PortalLayout";
import { PageMeta } from "@/components/seo/PageMeta";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Plus, Search, MoreHorizontal, Eye, Edit, Trash2,
  Copy, Archive, CheckCircle, Home, Star, Filter,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBdt } from "@/lib/formatters";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

const COMPANY_ID = 1;

const STATUS_TAB = ["all", "available", "sold", "rented", "archived"] as const;
type StatusTab = (typeof STATUS_TAB)[number];

const STATUS_STYLES: Record<string, string> = {
  available: "bg-emerald-100 text-emerald-700 border-emerald-200",
  sold:      "bg-slate-100 text-slate-600 border-slate-200",
  rented:    "bg-blue-100 text-blue-700 border-blue-200",
  archived:  "bg-gray-100 text-gray-500 border-gray-200",
};

export default function PortalProperties() {
  const [tab, setTab] = useState<StatusTab>("all");
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const { toast } = useToast();

  const { data: propertiesData, isLoading, refetch } = useGetCompanyProperties(COMPANY_ID, {
    query: { queryKey: ["portalPropertiesList"] },
  });
  const deleteMutation = useDeleteProperty();

  const allProperties = propertiesData?.data ?? [];

  const filtered = allProperties.filter(p => {
    const matchTab = tab === "all" || p.status === tab;
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.name?.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMutation.mutateAsync({ id: deleteId });
      toast({ title: "Property deleted", description: "The property has been removed." });
      refetch();
    } catch {
      toast({ title: "Error", description: "Could not delete property.", variant: "destructive" });
    }
    setDeleteId(null);
  };

  const tabCount = (status: StatusTab) =>
    status === "all" ? allProperties.length : allProperties.filter(p => p.status === status).length;

  return (
    <PortalLayout title="Properties">
      <PageMeta title="Properties – Nestora Portal" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-primary">Properties</h2>
          <p className="text-sm text-muted-foreground mt-1">{propertiesData?.total ?? 0} total listings</p>
        </div>
        <Button asChild className="bg-primary text-white hover:bg-primary/90 gap-2">
          <Link href="/portal/properties/new">
            <Plus className="w-4 h-4" />
            Add Property
          </Link>
        </Button>
      </div>

      {/* Filter row */}
      <div className="bg-white rounded-2xl border border-border/60 shadow-sm mb-6">
        {/* Tabs */}
        <div className="flex items-center gap-0 overflow-x-auto border-b border-border/60 px-4">
          {STATUS_TAB.map(s => (
            <button
              key={s}
              onClick={() => setTab(s)}
              className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap focus:outline-none ${
                tab === s
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-primary"
              }`}
              aria-current={tab === s ? "true" : undefined}
            >
              <span className="capitalize">{s}</span>
              <span className={`text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${
                tab === s ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
              }`}>
                {tabCount(s)}
              </span>
            </button>
          ))}
        </div>

        {/* Search + filter */}
        <div className="flex items-center gap-3 p-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Search properties..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9 text-sm"
              aria-label="Search properties"
            />
          </div>
          <Button variant="outline" size="sm" className="gap-2 text-sm h-9">
            <Filter className="w-3.5 h-3.5" />
            Filters
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
              <Home className="w-8 h-8 text-primary/30" />
            </div>
            <h3 className="font-semibold text-primary mb-1">No properties found</h3>
            <p className="text-muted-foreground text-sm mb-5">
              {search ? "Try adjusting your search." : "Add your first property to get started."}
            </p>
            <Button asChild size="sm" className="bg-primary text-white">
              <Link href="/portal/properties/new">
                <Plus className="w-4 h-4 mr-2" />
                Add Property
              </Link>
            </Button>
          </div>
        ) : (
          <table className="w-full" role="table" aria-label="Properties list">
            <thead>
              <tr className="border-b border-border/60 bg-secondary/40">
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-5 py-3">Property</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3 hidden md:table-cell">Type</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Price</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Views</th>
                <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.map(property => (
                <tr key={property.id} className="hover:bg-secondary/20 transition-colors group">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-10 rounded-xl overflow-hidden bg-secondary shrink-0">
                        <img
                          src={property.images?.[0]?.url ?? "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=200&q=60"}
                          alt=""
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-primary truncate max-w-[200px]">{property.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{property.location?.name}</p>
                      </div>
                      {property.featured && (
                        <span title="Featured listing" aria-label="Featured listing">
                          <Star className="w-3.5 h-3.5 fill-accent text-accent shrink-0" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 hidden md:table-cell">
                    <span className="text-sm text-muted-foreground capitalize">{property.type}</span>
                  </td>
                  <td className="px-4 py-4 hidden sm:table-cell">
                    <span className="text-sm font-semibold text-primary">{formatBdt(property.price)}</span>
                  </td>
                  <td className="px-4 py-4 hidden lg:table-cell">
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Eye className="w-3.5 h-3.5" />
                      {(property.viewCount ?? 0).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <Badge className={`capitalize text-xs border ${STATUS_STYLES[property.status ?? "available"] ?? "bg-gray-100 text-gray-600"}`}>
                      {property.status ?? "available"}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" asChild>
                        <a href={`/properties/${property.id}`} target="_blank" rel="noopener noreferrer" aria-label="View listing">
                          <Eye className="w-3.5 h-3.5" />
                        </a>
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" asChild>
                        <Link href={`/portal/properties/${property.id}/edit`} aria-label="Edit property">
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" aria-label="More actions">
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem className="gap-2 text-sm cursor-pointer">
                            <Star className="w-3.5 h-3.5 text-accent" />
                            {property.featured ? "Unfeature" : "Feature"} Property
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-sm cursor-pointer">
                            <Copy className="w-3.5 h-3.5" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-sm cursor-pointer">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                            Mark as Sold
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-sm cursor-pointer">
                            <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
                            Mark as Rented
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-sm cursor-pointer">
                            <Archive className="w-3.5 h-3.5" />
                            Archive
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="gap-2 text-sm cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
                            onClick={() => setDeleteId(property.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete confirmation dialog */}
      <AlertDialog open={deleteId != null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Property</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this listing and all associated data. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete Property
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PortalLayout>
  );
}
