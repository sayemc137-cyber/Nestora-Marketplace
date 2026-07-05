import { Router, type IRouter } from "express";
import { eq, like, and, desc, sql } from "drizzle-orm";
import { db, agentsTable, propertiesTable, companiesTable, locationsTable } from "@workspace/db";
import {
  ListAgentsQueryParams,
  CreateAgentBody,
  GetTopAgentsQueryParams,
  GetAgentParams,
  GetAgentPropertiesParams,
} from "@workspace/api-zod";
import { formatProperty } from "./companies";

const router: IRouter = Router();

function buildAgentResponse(
  agent: typeof agentsTable.$inferSelect,
  company?: typeof companiesTable.$inferSelect | null,
  location?: typeof locationsTable.$inferSelect | null,
  listingCount?: number
) {
  return {
    id: agent.id,
    name: agent.name,
    nameBn: agent.nameBn ?? null,
    phone: agent.phone,
    email: agent.email ?? null,
    photoUrl: agent.photoUrl ?? null,
    bio: agent.bio ?? null,
    companyId: agent.companyId ?? null,
    company: company ? {
      id: company.id,
      name: company.name,
      nameBn: company.nameBn ?? null,
      slug: company.slug,
      description: company.description ?? null,
      logoUrl: company.logoUrl ?? null,
      coverUrl: company.coverUrl ?? null,
      phone: company.phone,
      email: company.email ?? null,
      website: company.website ?? null,
      address: company.address ?? null,
      locationId: company.locationId ?? null,
      verified: company.verified,
      established: company.established ?? null,
      agentCount: null,
      listingCount: null,
      rating: company.rating ?? null,
      createdAt: company.createdAt.toISOString(),
    } : undefined,
    locationId: agent.locationId ?? null,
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
    verified: agent.verified,
    specialization: agent.specialization,
    listingCount: listingCount ?? null,
    rating: agent.rating ?? null,
    reviewCount: agent.reviewCount,
    experience: agent.experience ?? null,
    createdAt: agent.createdAt.toISOString(),
  };
}

router.get("/agents", async (req, res): Promise<void> => {
  const parsed = ListAgentsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { companyId, search, limit } = parsed.data;
  const conditions = [];
  if (companyId != null) conditions.push(eq(agentsTable.companyId, companyId));
  if (search) conditions.push(like(agentsTable.name, `%${search}%`));

  const agents = await db
    .select()
    .from(agentsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(agentsTable.rating))
    .limit(limit ?? 20);

  res.json(agents.map(a => buildAgentResponse(a)));
});

router.post("/agents", async (req, res): Promise<void> => {
  const parsed = CreateAgentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [agent] = await db.insert(agentsTable).values(parsed.data).returning();
  res.status(201).json(buildAgentResponse(agent));
});

router.get("/agents/top", async (req, res): Promise<void> => {
  const parsed = GetTopAgentsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const limit = parsed.data.limit ?? 8;

  const agents = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.verified, true))
    .orderBy(desc(agentsTable.rating))
    .limit(limit);

  const withCounts = await Promise.all(agents.map(async (a) => {
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(propertiesTable).where(eq(propertiesTable.agentId, a.id));
    return buildAgentResponse(a, null, null, Number(count));
  }));

  res.json(withCounts);
});

router.get("/agents/:id", async (req, res): Promise<void> => {
  const params = GetAgentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [agent] = await db.select().from(agentsTable).where(eq(agentsTable.id, params.data.id));
  if (!agent) {
    res.status(404).json({ error: "Agent not found" });
    return;
  }

  let company = null;
  if (agent.companyId) {
    const [c] = await db.select().from(companiesTable).where(eq(companiesTable.id, agent.companyId));
    company = c ?? null;
  }

  let location = null;
  if (agent.locationId) {
    const [loc] = await db.select().from(locationsTable).where(eq(locationsTable.id, agent.locationId));
    location = loc ?? null;
  }

  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(propertiesTable).where(eq(propertiesTable.agentId, agent.id));

  res.json(buildAgentResponse(agent, company, location, Number(count)));
});

router.get("/agents/:id/properties", async (req, res): Promise<void> => {
  const params = GetAgentPropertiesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const properties = await db
    .select()
    .from(propertiesTable)
    .where(eq(propertiesTable.agentId, params.data.id))
    .orderBy(desc(propertiesTable.createdAt))
    .limit(20);

  res.json(properties.map(formatProperty));
});

export default router;
