import { formatBdt } from "@/lib/formatters";

interface PriceFormatterProps {
  price: number;
  unit?: string | null;
  className?: string;
}

export function PriceFormatter({ price, unit, className }: PriceFormatterProps) {
  return (
    <span className={className} data-testid={`text-price-${price}`}>
      {formatBdt(price)}
      {unit === "per_month" && <span className="text-sm font-normal text-muted-foreground">/mo</span>}
      {unit === "per_sqft" && <span className="text-sm font-normal text-muted-foreground">/sqft</span>}
    </span>
  );
}
