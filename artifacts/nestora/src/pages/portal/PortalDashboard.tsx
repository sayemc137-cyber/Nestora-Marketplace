import { PortalLayout } from "@/layouts/PortalLayout";
import { PageMeta } from "@/components/seo/PageMeta";
import { useGetCompanyProperties, useGetCompanyAgents, useGetStatsByType } from "@workspace/api-client-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  Home, Eye, TrendingUp, Users, Handshake,
  ArrowUpRight, ArrowDownRight, MoreHorizontal,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { formatBdt } from "@/lib/formatters";

const COMPANY_ID = 1;

// Mock data for charts (no live time-series endpoint)
const MONTHLY_VIEWS = [
  { month: "Jan", views: 820, leads: 12 },
  { month: "Feb", views: 1140, leads: 18 },
  { month: "Mar", views: 980, leads: 14 },
  { month: "Apr", views: 1520, leads: 22 },
  { month: "May", views: 1890, leads: 31 },
  { month: "Jun", views: 2240, leads: 38 },
  { month: "Jul", views: 1970, leads: 29 },
];

const LEAD_GROWTH = [
  { month: "Jan", leads: 12 },
  { month: "Feb", leads: 18 },
  { month: "Mar", leads: 14 },
  { month: "Apr", leads: 22 },
  { month: "May", leads: 31 },
  { month: "Jun", leads: 38 },
  { month: "Jul", leads: 29 },
];

const PIE_COLORS = ["#D4AF37", "#0F172A", "#3B82F6", "#10B981", "#F59E0B", "#EF4444"];

const RECENT_LEADS = [
  { id: 1, name: "Rahim Uddin", property: "Luxury Penthouse – Gulshan", date: "2h ago", status: "new", message: "Interested in viewing this weekend." },
  { id: 2, name: "Fatema Begum", property: "3-Bed Apartment – Banani", date: "5h ago", status: "contacted", message: "Please send floor plan details." },
  { id: 3, name: "Kamal Hossain", property: "Duplex – Dhanmondi", date: "1d ago", status: "qualified", message: "Ready to negotiate price." },
  { id: 4, name: "Nusrat Jahan", property: "Villa – Bashundhara", date: "2d ago", status: "new", message: "What is the minimum down payment?" },
];

const STATUS_COLOR: Record<string, string> = {
  new: "bg-blue-100 text-blue-700",
  contacted: "bg-yellow-100 text-yellow-700",
  qualified: "bg-emerald-100 text-emerald-700",
  closed: "bg-gray-100 text-gray-600",
};

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ElementType;
  change?: number;
  accent?: boolean;
}

function StatCard({ label, value, icon: Icon, change, accent }: StatCardProps) {
  const positive = (change ?? 0) >= 0;
  return (
    <div className={`bg-white rounded-2xl p-5 border border-border/60 shadow-sm flex flex-col gap-3 ${accent ? "ring-1 ring-accent/30" : ""}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${accent ? "bg-accent/15" : "bg-secondary"}`}>
          <Icon className={`w-4.5 h-4.5 ${accent ? "text-accent" : "text-primary"}`} aria-hidden="true" />
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold text-primary">{value}</div>
        {change != null && (
          <div className={`flex items-center gap-1 text-xs mt-1 font-medium ${positive ? "text-emerald-600" : "text-red-500"}`}>
            {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {Math.abs(change)}% vs last month
          </div>
        )}
      </div>
    </div>
  );
}

export default function PortalDashboard() {
  const { data: propertiesData } = useGetCompanyProperties(COMPANY_ID, {
    query: { queryKey: ["portalCompanyProperties"] },
  });
  const { data: agents } = useGetCompanyAgents(COMPANY_ID, {
    query: { queryKey: ["portalCompanyAgents"] },
  });
  const { data: typeStats } = useGetStatsByType({ query: { queryKey: ["portalStatsByType"] } });

  const properties = propertiesData?.data ?? [];
  const totalProperties = propertiesData?.total ?? 0;
  const activeListings = properties.filter(p => p.status === "active").length;
  const soldProperties = properties.filter(p => p.status === "sold").length;
  const rentedProperties = properties.filter(p => p.status === "rented").length;
  const totalViews = properties.reduce((acc, p) => acc + (p.viewCount ?? 0), 0);
  const agentCount = agents?.length ?? 0;

  const pieData = typeStats?.map(s => ({ name: s.type, value: s.count })) ?? [];

  return (
    <PortalLayout title="Dashboard">
      <PageMeta title="Dashboard – Nestora Portal" />

      {/* Page heading */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-primary">Good morning, Sheltech 👋</h2>
          <p className="text-muted-foreground text-sm mt-1">Here's what's happening with your listings today.</p>
        </div>
        <Button asChild className="bg-primary text-white hover:bg-primary/90 gap-2">
          <Link href="/portal/properties/new">
            <Home className="w-4 h-4" />
            Add Property
          </Link>
        </Button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Properties" value={totalProperties} icon={Home} change={12} />
        <StatCard label="Active Listings" value={activeListings} icon={TrendingUp} change={8} accent />
        <StatCard label="Total Views" value={totalViews.toLocaleString()} icon={Eye} change={23} />
        <StatCard label="Agents" value={agentCount} icon={Users} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Sold Properties" value={soldProperties} icon={Handshake} change={-5} />
        <StatCard label="Rented Out" value={rentedProperties} icon={Home} change={4} />
        <StatCard label="Total Leads" value={164} icon={Users} change={31} accent />
        <StatCard label="This Month Leads" value={29} icon={TrendingUp} change={-8} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Monthly views + leads */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-border/60 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-primary">Property Views & Leads</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Last 7 months</p>
            </div>
            <Button variant="ghost" size="icon" className="text-muted-foreground" aria-label="More options">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MONTHLY_VIEWS} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="leadsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0F172A" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#0F172A" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="views" name="Views" stroke="#D4AF37" strokeWidth={2} fill="url(#viewsGrad)" dot={{ r: 3, fill: "#D4AF37" }} />
              <Area type="monotone" dataKey="leads" name="Leads" stroke="#0F172A" strokeWidth={2} fill="url(#leadsGrad)" dot={{ r: 3, fill: "#0F172A" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Properties by Type */}
        <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-primary">By Property Type</h3>
              <p className="text-xs text-muted-foreground mt-0.5">All listings</p>
            </div>
          </div>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {pieData.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {pieData.slice(0, 4).map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                      <span className="text-muted-foreground capitalize">{item.name}</span>
                    </div>
                    <span className="font-semibold text-primary">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
          )}
        </div>
      </div>

      {/* Lead growth bar chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-5">
          <div className="mb-5">
            <h3 className="font-semibold text-primary">Lead Growth</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Monthly inquiries received</p>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={LEAD_GROWTH} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
              <Bar dataKey="leads" name="Leads" fill="#D4AF37" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent leads */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-border/60 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-primary">Recent Leads</h3>
            <Button variant="ghost" size="sm" asChild className="text-accent hover:text-accent/80 text-xs">
              <Link href="/portal/leads">View all →</Link>
            </Button>
          </div>
          <div className="space-y-3">
            {RECENT_LEADS.map(lead => (
              <div key={lead.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-secondary/60 transition-colors">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                  {lead.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm text-primary">{lead.name}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${STATUS_COLOR[lead.status]}`}>
                      {lead.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{lead.property}</p>
                  <p className="text-xs text-muted-foreground/70 italic mt-0.5 truncate">"{lead.message}"</p>
                </div>
                <span className="text-[11px] text-muted-foreground shrink-0">{lead.date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent properties */}
      {properties.length > 0 && (
        <div className="bg-white rounded-2xl border border-border/60 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-border/60">
            <h3 className="font-semibold text-primary">Recent Properties</h3>
            <Button variant="ghost" size="sm" asChild className="text-accent hover:text-accent/80 text-xs">
              <Link href="/portal/properties">View all →</Link>
            </Button>
          </div>
          <div className="divide-y divide-border/40">
            {properties.slice(0, 5).map(property => (
              <div key={property.id} className="flex items-center gap-4 px-5 py-4 hover:bg-secondary/30 transition-colors">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-secondary shrink-0">
                  <img
                    src={property.images?.[0]?.url ?? "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=200&q=60"}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-primary truncate">{property.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{property.location?.name}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-semibold text-sm text-primary">{formatBdt(property.price)}</p>
                  <Badge className={`text-[10px] capitalize ${
                    property.status === "active" ? "bg-emerald-100 text-emerald-700 border-emerald-200" :
                    property.status === "sold" ? "bg-gray-100 text-gray-600 border-gray-200" :
                    "bg-blue-100 text-blue-700 border-blue-200"
                  }`}>
                    {property.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
