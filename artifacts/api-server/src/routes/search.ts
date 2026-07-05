import { Router, type IRouter } from "express";
import { like, or } from "drizzle-orm";
import { db, locationsTable, propertiesTable, projectsTable, companiesTable, agentsTable } from "@workspace/db";
import { GetSearchSuggestionsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/search/suggestions", async (req, res): Promise<void> => {
  const parsed = GetSearchSuggestionsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { q, limit } = parsed.data;
  const maxResults = limit ?? 8;
  const pattern = `%${q}%`;

  const [locations, properties, projects, companies] = await Promise.all([
    db.select().from(locationsTable).where(like(locationsTable.name, pattern)).limit(3),
    db.select().from(propertiesTable).where(like(propertiesTable.title, pattern)).limit(3),
    db.select().from(projectsTable).where(like(projectsTable.name, pattern)).limit(2),
    db.select().from(companiesTable).where(like(companiesTable.name, pattern)).limit(2),
  ]);

  const suggestions = [
    ...locations.map(loc => ({
      id: `location-${loc.id}`,
      label: loc.name,
      sublabel: loc.type,
      type: "location" as const,
      url: `/locations/${loc.id}`,
    })),
    ...properties.map(p => ({
      id: `property-${p.id}`,
      label: p.title,
      sublabel: `${p.purpose === "buy" ? "For Sale" : "For Rent"} • ${p.type}`,
      type: "property" as const,
      url: `/properties/${p.id}`,
    })),
    ...projects.map(p => ({
      id: `project-${p.id}`,
      label: p.name,
      sublabel: `New Project • ${p.status.replace(/_/g, " ")}`,
      type: "project" as const,
      url: `/projects/${p.id}`,
    })),
    ...companies.map(c => ({
      id: `company-${c.id}`,
      label: c.name,
      sublabel: "Real Estate Company",
      type: "company" as const,
      url: `/companies/${c.id}`,
    })),
  ].slice(0, maxResults);

  res.json(suggestions);
});

export default router;
