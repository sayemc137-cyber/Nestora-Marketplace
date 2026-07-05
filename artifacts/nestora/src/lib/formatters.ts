export function formatBdt(price: number): string {
  if (price >= 10000000) {
    return `৳ ${(price / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (price >= 100000) {
    return `৳ ${(price / 100000).toFixed(2).replace(/\.00$/, "")} Lac`;
  }
  return `৳ ${price.toLocaleString("en-IN")}`;
}

export function formatArea(area: number): string {
  return `${area.toLocaleString("en-IN")} sqft`;
}

export function convertSqftToKatha(sqft: number): string {
  // 1 Katha = 720 sqft
  return `${(sqft / 720).toFixed(2).replace(/\.00$/, "")} Katha`;
}
