import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, developersTable, locationsTable, projectsTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import {
  ListDevelopersQueryParams,
  GetDeveloperParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function buildDeveloperResponse(
  dev: typeof developersTable.$inferSelect,
  location?: typeof locationsTable.$inferSelect | null,
  projectCount?: number
) {
  return {
    id: dev.id,
    name: dev.name,
    nameBn: dev.nameBn ?? null,
    slug: dev.slug,
    description: dev.description ?? null,
    logoUrl: dev.logoUrl ?? null,
    coverUrl: dev.coverUrl ?? null,
    phone: dev.phone ?? null,
    email: dev.email ?? null,
    website: dev.website ?? null,
    address: dev.address ?? null,
    locationId: dev.locationId ?? null,
    location: location ? {
      id: location.id,
      name: location.name,
      nameBn: location.nameBn ?? null,
      type: location.type,
      slug: location.slug,
      parentId: location.parentId ?? null,
      postalCode: location.postalCode ?? null,
      propertyCount: null,
    } : undefined,
    verified: dev.verified,
    established: dev.established ?? null,
    projectCount: projectCount ?? null,
    rating: dev.rating ?? null,
    createdAt: dev.createdAt.toISOString(),
  };
}

export { buildDeveloperResponse };

router.get("/developers", async (req, res): Promise<void> => {
  const parsed = ListDevelopersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { verified, limit } = parsed.data;
  const conditions = [];
  if (verified != null) conditions.push(eq(developersTable.verified, verified));

  const devs = await db
    .select()
    .from(developersTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(developersTable.rating))
    .limit(limit ?? 20);

  res.json(devs.map(d => buildDeveloperResponse(d)));
});

router.get("/developers/:id", async (req, res): Promise<void> => {
  const params = GetDeveloperParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [dev] = await db.select().from(developersTable).where(eq(developersTable.id, params.data.id));
  if (!dev) {
    res.status(404).json({ error: "Developer not found" });
    return;
  }

  let location = null;
  if (dev.locationId) {
    const [loc] = await db.select().from(locationsTable).where(eq(locationsTable.id, dev.locationId));
    location = loc ?? null;
  }

  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(projectsTable).where(eq(projectsTable.developerId, dev.id));

  res.json(buildDeveloperResponse(dev, location, Number(count)));
});

export default router;
