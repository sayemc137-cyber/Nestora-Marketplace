import { useState } from "react";
import { PortalLayout } from "@/layouts/PortalLayout";
import { PageMeta } from "@/components/seo/PageMeta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search, Phone, Mail, MessageSquare, Calendar,
  MoreHorizontal, Filter, Download, ChevronDown,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

type LeadStatus = "new" | "contacted" | "qualified" | "closed" | "lost";

interface Lead {
  id: number;
  name: string;
  phone: string;
  email: string;
  property: string;
  propertyId: number;
  message: string;
  date: string;
  status: LeadStatus;
}

const MOCK_LEADS: Lead[] = [
  { id: 1, name: "Rahim Uddin", phone: "+880 1711-223344", email: "rahim@example.com", property: "Luxury 4-Bed Penthouse in Gulshan-2", propertyId: 1, message: "I am interested in viewing this property this weekend. Can you please arrange a visit?", date: "2026-07-07T08:20:00", status: "new" },
  { id: 2, name: "Fatema Begum", phone: "+880 1812-556677", email: "fatema@example.com", property: "Semi-Furnished 3-Bed Apartment, Banani", propertyId: 2, message: "Please send me the floor plan and any additional photos of the kitchen.", date: "2026-07-07T05:45:00", status: "contacted" },
  { id: 3, name: "Kamal Hossain", phone: "+880 1600-889900", email: "kamal.hossain@gmail.com", property: "Spacious 4-Bed Duplex in Banani", propertyId: 4, message: "I'm ready to negotiate. What is the lowest acceptable price?", date: "2026-07-06T14:30:00", status: "qualified" },
  { id: 4, name: "Nusrat Jahan", phone: "+880 1977-112233", email: "nusrat.j@yahoo.com", property: "Elegant 3-Bed Apartment in Dhanmondi", propertyId: 5, message: "What is the minimum down payment for this property? Is bank loan available?", date: "2026-07-05T11:00:00", status: "new" },
  { id: 5, name: "Tanvir Ahmed", phone: "+880 1533-445566", email: "tanvir@office.com", property: "Commercial Space in Motijheel", propertyId: 8, message: "We are looking for a long-term lease for our company office. Please share rental details.", date: "2026-07-04T09:15:00", status: "closed" },
  { id: 6, name: "Shirin Akter", phone: "+880 1788-778899", email: "shirin.akter@gmail.com", property: "Modern 2-Bed Apartment in Uttara", propertyId: 6, message: "Is the property still available? Can I schedule a visit tomorrow?", date: "2026-07-03T16:45:00", status: "contacted" },
  { id: 7, name: "Rubel Islam", phone: "+880 1655-334455", email: "rubel.islam@bd.com", property: "3-Bed Apartment for Rent in Banani DOHS", propertyId: 3, message: "We need to move in by 15th. Is early occupancy possible?", date: "2026-07-02T12:20:00", status: "qualified" },
  { id: 8, name: "Moriam Khatun", phone: "+880 1344-123456", email: "moriam@example.com", property: "Luxury 4-Bed Penthouse in Gulshan-2", propertyId: 1, message: "I'd like more information about the amenities and building management fees.", date: "2026-07-01T08:00:00", status: "lost" },
];

const STATUS_TABS = ["all", "new", "contacted", "qualified", "closed", "lost"] as const;

const STATUS_STYLE: Record<LeadStatus, string> = {
  new:       "bg-blue-100 text-blue-700 border-blue-200",
  contacted: "bg-yellow-100 text-yellow-700 border-yellow-200",
  qualified: "bg-emerald-100 text-emerald-700 border-emerald-200",
  closed:    "bg-slate-100 text-slate-600 border-slate-200",
  lost:      "bg-red-100 text-red-600 border-red-200",
};

const NEXT_STATUS: Record<LeadStatus, LeadStatus> = {
  new: "contacted",
  contacted: "qualified",
  qualified: "closed",
  closed: "closed",
  lost: "lost",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffH = Math.floor((now.getTime() - d.getTime()) / 3600000);
  if (diffH < 1) return "Just now";
  if (diffH < 24) return `${diffH}h ago`;
  if (diffH < 48) return "Yesterday";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export default function PortalLeads() {
  const [tab, setTab] = useState<(typeof STATUS_TABS)[number]>("all");
  const [search, setSearch] = useState("");
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [expanded, setExpanded] = useState<number | null>(null);
  const { toast } = useToast();

  const tabCount = (s: (typeof STATUS_TABS)[number]) =>
    s === "all" ? leads.length : leads.filter(l => l.status === s).length;

  const filtered = leads.filter(l => {
    const matchTab = tab === "all" || l.status === tab;
    const matchSearch = !search || l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.property.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const updateStatus = (id: number, status: LeadStatus) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
    toast({ title: "Lead updated", description: `Status changed to "${status}".` });
  };

  return (
    <PortalLayout title="Leads">
      <PageMeta title="Leads – Nestora Portal" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-primary">Leads & Inquiries</h2>
          <p className="text-sm text-muted-foreground mt-1">{leads.filter(l => l.status === "new").length} new inquiries pending</p>
        </div>
        <Button variant="outline" className="gap-2 text-sm h-9" onClick={() => toast({ title: "Exporting…", description: "Your leads CSV will be ready shortly." })}>
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </Button>
      </div>

      {/* Tabs + search */}
      <div className="bg-white rounded-2xl border border-border/60 shadow-sm mb-6">
        <div className="flex items-center overflow-x-auto border-b border-border/60 px-4">
          {STATUS_TABS.map(s => (
            <button
              key={s}
              onClick={() => setTab(s)}
              className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap capitalize focus:outline-none ${
                tab === s ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-primary"
              }`}
              aria-current={tab === s ? "true" : undefined}
            >
              {s}
              <span className={`text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${
                tab === s ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
              }`}>
                {tabCount(s)}
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 p-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Search by name, property, email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9 text-sm"
              aria-label="Search leads"
            />
          </div>
          <Button variant="outline" size="sm" className="gap-2 h-9 text-sm">
            <Filter className="w-3.5 h-3.5" />
            Filter
          </Button>
        </div>
      </div>

      {/* Leads list */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border/60 shadow-sm flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <MessageSquare className="w-7 h-7 text-primary/30" />
          </div>
          <h3 className="font-semibold text-primary mb-1">No leads found</h3>
          <p className="text-muted-foreground text-sm">
            {search ? "Try adjusting your search." : "Leads will appear here when buyers enquire about your listings."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(lead => (
            <div key={lead.id} className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden">
              {/* Header row */}
              <div className="flex items-start gap-4 p-5">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                  {lead.name[0]}
                </div>

                {/* Main info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2 mb-0.5">
                    <span className="font-semibold text-primary text-sm">{lead.name}</span>
                    <Badge className={`text-[10px] capitalize border ${STATUS_STYLE[lead.status]}`}>
                      {lead.status}
                    </Badge>
                    {lead.status === "new" && (
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" title="New lead" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    Re: <span className="text-primary font-medium">{lead.property}</span>
                  </p>
                  <p className="text-xs text-muted-foreground/80 italic mt-1 line-clamp-1">"{lead.message}"</p>
                </div>

                {/* Right: date + actions */}
                <div className="flex items-center gap-2 shrink-0 self-start">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" aria-hidden="true" />
                    {formatDate(lead.date)}
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" aria-label="Lead actions">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      {(["new", "contacted", "qualified", "closed", "lost"] as LeadStatus[])
                        .filter(s => s !== lead.status)
                        .map(s => (
                          <DropdownMenuItem
                            key={s}
                            className="text-sm capitalize cursor-pointer"
                            onClick={() => updateStatus(lead.id, s)}
                          >
                            Mark as {s}
                          </DropdownMenuItem>
                        ))
                      }
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <button
                    onClick={() => setExpanded(expanded === lead.id ? null : lead.id)}
                    className="text-muted-foreground hover:text-primary transition-colors"
                    aria-label={expanded === lead.id ? "Collapse" : "Expand"}
                    aria-expanded={expanded === lead.id}
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform ${expanded === lead.id ? "rotate-180" : ""}`} />
                  </button>
                </div>
              </div>

              {/* Expanded detail */}
              {expanded === lead.id && (
                <div className="px-5 pb-5 pt-0">
                  <div className="bg-secondary/50 rounded-xl p-4 border border-border/60">
                    {/* Full message */}
                    <p className="text-sm text-primary mb-4">"{lead.message}"</p>

                    {/* Contact info + actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                      <div className="flex flex-wrap gap-3">
                        <a
                          href={`tel:${lead.phone}`}
                          className="flex items-center gap-2 text-xs font-medium text-primary bg-white px-3 py-2 rounded-xl border border-border hover:border-primary/30 hover:bg-secondary transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5 text-accent" />
                          {lead.phone}
                        </a>
                        <a
                          href={`mailto:${lead.email}`}
                          className="flex items-center gap-2 text-xs font-medium text-primary bg-white px-3 py-2 rounded-xl border border-border hover:border-primary/30 hover:bg-secondary transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5 text-accent" />
                          {lead.email}
                        </a>
                      </div>

                      <div className="flex gap-2 shrink-0">
                        {lead.status !== "closed" && lead.status !== "lost" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs h-8 gap-1"
                            onClick={() => updateStatus(lead.id, NEXT_STATUS[lead.status])}
                          >
                            Mark as {NEXT_STATUS[lead.status]}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          className="text-xs h-8 bg-primary text-white hover:bg-primary/90"
                          onClick={() => toast({ title: "Reply sent", description: "This feature requires messaging integration." })}
                        >
                          Reply
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}
