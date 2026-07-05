import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, propertiesTable, agentsTable, companiesTable, developersTable, projectsTable, locationsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/stats/marketplace", async (_req, res): Promise<void> => {
  const [[{ total }], [{ forSale }], [{ forRent }], [{ agents }], [{ companies }], [{ devs }], [{ projects }]] = await Promise.all([
    db.select({ total: sql<number>`count(*)` }).from(propertiesTable).where(eq(propertiesTable.status, "active")),
    db.select({ forSale: sql<number>`count(*)` }).from(propertiesTable).where(eq(propertiesTable.purpose, "buy")),
    db.select({ forRent: sql<number>`count(*)` }).from(propertiesTable).where(eq(propertiesTable.purpose, "rent")),
    db.select({ agents: sql<number>`count(*)` }).from(agentsTable),
    db.select({ companies: sql<number>`count(*)` }).from(companiesTable),
    db.select({ devs: sql<number>`count(*)` }).from(developersTable),
    db.select({ projects: sql<number>`count(*)` }).from(projectsTable),
  ]);

  const [{ locs }] = await db.select({ locs: sql<number>`count(*)` }).from(locationsTable);

  res.json({
    totalProperties: Number(total),
    totalForSale: Number(forSale),
    totalForRent: Number(forRent),
    totalAgents: Number(agents),
    totalCompanies: Number(companies),
    totalDevelopers: Number(devs),
    totalProjects: Number(projects),
    totalLocations: Number(locs),
  });
});

router.get("/stats/by-location", async (_req, res): Promise<void> => {
  const results = await db
    .select({
      locationId: propertiesTable.locationId,
      propertyCount: sql<number>`count(*)`,
    })
    .from(propertiesTable)
    .where(eq(propertiesTable.status, "active"))
    .groupBy(propertiesTable.locationId)
    .orderBy(sql`count(*) desc`)
    .limit(8);

  const withNames = await Promise.all(results.map(async (r) => {
    const [loc] = await db.select().from(locationsTable).where(eq(locationsTable.id, r.locationId));
    return {
      locationId: r.locationId,
      locationName: loc?.name ?? "Unknown",
      propertyCount: Number(r.propertyCount),
      coverUrl: null,
    };
  }));

  res.json(withNames);
});

router.get("/stats/by-type", async (_req, res): Promise<void> => {
  const results = await db
    .select({
      type: propertiesTable.type,
      count: sql<number>`count(*)`,
    })
    .from(propertiesTable)
    .where(eq(propertiesTable.status, "active"))
    .groupBy(propertiesTable.type)
    .orderBy(sql`count(*) desc`);

  const labels: Record<string, string> = {
    apartment: "Apartments",
    house: "Houses",
    plot: "Plots",
    commercial: "Commercial",
    villa: "Villas",
  };

  res.json(results.map(r => ({
    type: r.type,
    count: Number(r.count),
    label: labels[r.type] ?? r.type,
  })));
});

export default router;
