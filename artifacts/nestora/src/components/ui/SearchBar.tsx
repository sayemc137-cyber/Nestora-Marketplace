import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Search, MapPin, Building, Home, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useGetSearchSuggestions } from "@workspace/api-client-react";
import { useDebounce } from "@/hooks/use-debounce";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const [, setLocation] = useLocation();
  const [showSuggestions, setShowSuggestions] = useState(false);

  const { data: suggestions } = useGetSearchSuggestions(
    { q: debouncedQuery, limit: 5 },
    { query: { enabled: debouncedQuery.length > 2, queryKey: ["searchSuggestions", debouncedQuery] } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setLocation(`/search?q=${encodeURIComponent(query.trim())}`);
      setShowSuggestions(false);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "location": return <MapPin className="w-4 h-4 text-muted-foreground" />;
      case "project": return <Building className="w-4 h-4 text-muted-foreground" />;
      case "company": return <Building className="w-4 h-4 text-muted-foreground" />;
      case "agent": return <User className="w-4 h-4 text-muted-foreground" />;
      default: return <Home className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getUrl = (type: string, id: string) => {
    switch (type) {
      case "location": return `/locations/${id}`;
      case "property": return `/properties/${id}`;
      case "project": return `/projects/${id}`;
      case "company": return `/companies/${id}`;
      case "agent": return `/agents/${id}`;
      default: return `/search?q=${encodeURIComponent(id)}`;
    }
  };

  return (
    <div className="relative w-full max-w-3xl mx-auto" data-testid="container-search-bar">
      <form onSubmit={handleSearch} className="relative flex items-center">
        <div className="absolute left-4 z-10 text-muted-foreground">
          <Search className="w-5 h-5" />
        </div>
        <Input
          type="text"
          placeholder="Search by location, project, or agent..."
          className="w-full h-14 pl-12 pr-32 text-lg rounded-full border-2 border-border shadow-sm focus-visible:ring-accent focus-visible:border-accent transition-all"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          data-testid="input-global-search"
        />
        <Button 
          type="submit" 
          className="absolute right-2 h-10 rounded-full px-6 bg-primary hover:bg-primary/90 text-white font-medium"
          data-testid="button-submit-search"
        >
          Search
        </Button>
      </form>

      {showSuggestions && query.length > 2 && suggestions && suggestions.length > 0 && (
        <div className="absolute top-full mt-2 w-full bg-white rounded-xl shadow-xl border border-border overflow-hidden z-50 animate-in fade-in slide-in-from-top-4">
          <div className="py-2">
            {suggestions.map((suggestion) => (
              <Link 
                key={`${suggestion.type}-${suggestion.id}`} 
                href={suggestion.url || getUrl(suggestion.type, suggestion.id)}
                onClick={() => setShowSuggestions(false)}
              >
                <div className="flex items-center px-4 py-3 hover:bg-secondary cursor-pointer transition-colors" data-testid={`link-suggestion-${suggestion.id}`}>
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center mr-3 shrink-0">
                    {getIcon(suggestion.type)}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-medium text-primary text-sm">{suggestion.label}</span>
                    {suggestion.sublabel && (
                      <span className="text-xs text-muted-foreground">{suggestion.sublabel}</span>
                    )}
                  </div>
                  <div className="ml-auto text-xs font-medium uppercase tracking-wider text-muted-foreground/60 bg-secondary px-2 py-1 rounded">
                    {suggestion.type}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
