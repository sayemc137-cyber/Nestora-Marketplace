import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, projectsTable, developersTable, locationsTable } from "@workspace/db";
import {
  ListProjectsQueryParams,
  CreateProjectBody,
  GetFeaturedProjectsQueryParams,
  GetProjectParams,
} from "@workspace/api-zod";
import { buildDeveloperResponse } from "./developers";

const router: IRouter = Router();

function buildProjectResponse(
  project: typeof projectsTable.$inferSelect,
  developer?: typeof developersTable.$inferSelect | null,
  location?: typeof locationsTable.$inferSelect | null
) {
  return {
    id: project.id,
    name: project.name,
    nameBn: project.nameBn ?? null,
    slug: project.slug,
    description: project.description ?? null,
    status: project.status,
    type: project.type ?? null,
    minPrice: project.minPrice ?? null,
    maxPrice: project.maxPrice ?? null,
    currency: project.currency,
    totalUnits: project.totalUnits ?? null,
    availableUnits: project.availableUnits ?? null,
    completionDate: project.completionDate ?? null,
    locationId: project.locationId,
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
    address: project.address ?? null,
    coverUrl: project.coverUrl ?? null,
    images: project.images,
    amenities: project.amenities,
    developerId: project.developerId,
    developer: developer ? buildDeveloperResponse(developer) : undefined,
    featured: project.featured,
    latitude: project.latitude ?? null,
    longitude: project.longitude ?? null,
    createdAt: project.createdAt.toISOString(),
  };
}

router.get("/projects", async (req, res): Promise<void> => {
  const parsed = ListProjectsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { developerId, locationId, status, limit } = parsed.data;

  const conditions = [];
  if (developerId != null) conditions.push(eq(projectsTable.developerId, developerId));
  if (locationId != null) conditions.push(eq(projectsTable.locationId, locationId));
  if (status) conditions.push(eq(projectsTable.status, status as "pre_launch" | "under_construction" | "ready"));

  const projects = await db
    .select()
    .from(projectsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(projectsTable.createdAt))
    .limit(limit ?? 12);

  const withDetails = await Promise.all(projects.map(async (p) => {
    const [dev] = await db.select().from(developersTable).where(eq(developersTable.id, p.developerId));
    const [loc] = await db.select().from(locationsTable).where(eq(locationsTable.id, p.locationId));
    return buildProjectResponse(p, dev ?? null, loc ?? null);
  }));

  res.json(withDetails);
});

router.post("/projects", async (req, res): Promise<void> => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const slug = parsed.data.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") + "-" + Date.now();
  const type =
    parsed.data.type === "apartment" ||
    parsed.data.type === "villa" ||
    parsed.data.type === "mixed" ||
    parsed.data.type === "commercial"
      ? parsed.data.type
      : null;
  const [project] = await db.insert(projectsTable).values({ ...parsed.data, slug, type }).returning();
  res.status(201).json(buildProjectResponse(project));
});

router.get("/projects/featured", async (req, res): Promise<void> => {
  const parsed = GetFeaturedProjectsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const limit = parsed.data.limit ?? 6;

  const projects = await db
    .select()
    .from(projectsTable)
    .where(eq(projectsTable.featured, true))
    .orderBy(desc(projectsTable.createdAt))
    .limit(limit);

  const withDetails = await Promise.all(projects.map(async (p) => {
    const [dev] = await db.select().from(developersTable).where(eq(developersTable.id, p.developerId));
    const [loc] = await db.select().from(locationsTable).where(eq(locationsTable.id, p.locationId));
    return buildProjectResponse(p, dev ?? null, loc ?? null);
  }));

  res.json(withDetails);
});

router.get("/projects/:id", async (req, res): Promise<void> => {
  const params = GetProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, params.data.id));
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  const [dev] = await db.select().from(developersTable).where(eq(developersTable.id, project.developerId));
  const [loc] = await db.select().from(locationsTable).where(eq(locationsTable.id, project.locationId));

  res.json(buildProjectResponse(project, dev ?? null, loc ?? null));
});

export default router;
