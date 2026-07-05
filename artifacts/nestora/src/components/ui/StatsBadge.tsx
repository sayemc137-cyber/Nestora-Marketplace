import { useGetMarketplaceStats } from "@workspace/api-client-react";

export function StatsBadge() {
  const { data: stats, isLoading } = useGetMarketplaceStats();

  if (isLoading || !stats) {
    return (
      <div className="flex flex-wrap gap-4 py-6 justify-center animate-pulse">
        <div className="h-8 w-24 bg-primary/10 rounded"></div>
        <div className="h-8 w-24 bg-primary/10 rounded"></div>
        <div className="h-8 w-24 bg-primary/10 rounded"></div>
      </div>
    );
  }

  const items = [
    { label: "Properties", value: stats.totalProperties },
    { label: "Agents", value: stats.totalAgents },
    { label: "New Projects", value: stats.totalProjects },
  ];

  return (
    <div className="flex flex-wrap items-center justify-center gap-8 py-8 border-y border-border/50 bg-secondary/50">
      {items.map((item, index) => (
        <div key={index} className="flex flex-col items-center">
          <span className="text-3xl font-serif font-bold text-primary">
            {item.value.toLocaleString()}+
          </span>
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
