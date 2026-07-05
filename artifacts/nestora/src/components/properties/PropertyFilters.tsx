import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { PropertyType } from "@workspace/api-client-react";

interface PropertyFiltersProps {
  onFilterChange: (filters: any) => void;
  initialFilters?: any;
}

export function PropertyFilters({ onFilterChange, initialFilters = {} }: PropertyFiltersProps) {
  const [priceRange, setPriceRange] = useState([initialFilters.minPrice || 0, initialFilters.maxPrice || 100000000]);
  const [bedrooms, setBedrooms] = useState<string>(initialFilters.bedrooms?.toString() || "");
  const [types, setTypes] = useState<string[]>(initialFilters.type ? [initialFilters.type] : []);

  const handleApply = () => {
    onFilterChange({
      minPrice: priceRange[0],
      maxPrice: priceRange[1] < 100000000 ? priceRange[1] : undefined,
      bedrooms: bedrooms ? parseInt(bedrooms) : undefined,
      type: types.length > 0 ? types[0] : undefined,
    });
  };

  const handleReset = () => {
    setPriceRange([0, 100000000]);
    setBedrooms("");
    setTypes([]);
    onFilterChange({});
  };

  const toggleType = (type: string) => {
    setTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-border space-y-8">
      <div>
        <h3 className="text-lg font-semibold text-primary mb-4">Property Type</h3>
        <div className="space-y-3">
          {Object.entries(PropertyType).map(([key, value]) => (
            <div key={key} className="flex items-center space-x-2">
              <Checkbox 
                id={`type-${key}`} 
                checked={types.includes(value)}
                onCheckedChange={() => toggleType(value)}
              />
              <label htmlFor={`type-${key}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize">
                {key}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-primary mb-4">Price Range (BDT)</h3>
        <Slider
          defaultValue={[0, 100000000]}
          max={100000000}
          step={1000000}
          value={priceRange}
          onValueChange={setPriceRange}
          className="mb-6"
        />
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>৳ {(priceRange[0] / 100000).toFixed(0)} Lac</span>
          <span>{priceRange[1] >= 100000000 ? "Any" : `৳ ${(priceRange[1] / 10000000).toFixed(1)} Cr`}</span>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-primary mb-4">Bedrooms</h3>
        <RadioGroup value={bedrooms} onValueChange={setBedrooms} className="flex flex-wrap gap-2">
          {["1", "2", "3", "4", "5+"].map((num) => (
            <div key={num}>
              <RadioGroupItem value={num.replace("+", "")} id={`bed-${num}`} className="peer sr-only" />
              <Label
                htmlFor={`bed-${num}`}
                className="flex items-center justify-center px-4 py-2 border rounded-md cursor-pointer peer-data-[state=checked]:border-accent peer-data-[state=checked]:bg-accent/10 hover:bg-secondary transition-colors"
              >
                {num}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="flex gap-4 pt-4 border-t border-border">
        <Button variant="outline" className="flex-1" onClick={handleReset}>Reset</Button>
        <Button className="flex-1 bg-primary text-white hover:bg-primary/90" onClick={handleApply}>Apply</Button>
      </div>
    </div>
  );
}
