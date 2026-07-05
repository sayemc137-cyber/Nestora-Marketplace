import { Router, type IRouter } from "express";
import { eq, like, and, desc, sql } from "drizzle-orm";
import { db, companiesTable, agentsTable, propertiesTable, locationsTable } from "@workspace/db";
import {
  ListCompaniesQueryParams,
  CreateCompanyBody,
  GetTopCompaniesQueryParams,
  GetCompanyParams,
  GetCompanyAgentsParams,
  GetCompanyPropertiesParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function buildCompanyResponse(company: typeof companiesTable.$inferSelect, location?: typeof locationsTable.$inferSelect | null, listingCount?: number, agentCount?: number) {
  return {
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
    verified: company.verified,
    established: company.established ?? null,
    agentCount: agentCount ?? null,
    listingCount: listingCount ?? null,
    rating: company.rating ?? null,
    createdAt: company.createdAt.toISOString(),
  };
}

router.get("/companies", async (req, res): Promise<void> => {
  const parsed = ListCompaniesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { verified, search, limit } = parsed.data;
  const conditions = [];
  if (verified != null) conditions.push(eq(companiesTable.verified, verified));
  if (search) conditions.push(like(companiesTable.name, `%${search}%`));

  const companies = await db
    .select()
    .from(companiesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(companiesTable.createdAt))
    .limit(limit ?? 20);

  res.json(companies.map(c => buildCompanyResponse(c)));
});

router.post("/companies", async (req, res): Promise<void> => {
  const parsed = CreateCompanyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const slug = parsed.data.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") + "-" + Date.now();
  const [company] = await db.insert(companiesTable).values({ ...parsed.data, slug }).returning();
  res.status(201).json(buildCompanyResponse(company));
});

router.get("/companies/top", async (req, res): Promise<void> => {
  const parsed = GetTopCompaniesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const limit = parsed.data.limit ?? 8;

  const companies = await db
    .select()
    .from(companiesTable)
    .where(eq(companiesTable.verified, true))
    .orderBy(desc(companiesTable.rating))
    .limit(limit);

  const withCounts = await Promise.all(companies.map(async (c) => {
    const [{ count: lCount }] = await db.select({ count: sql<number>`count(*)` }).from(propertiesTable).where(eq(propertiesTable.companyId, c.id));
    const [{ count: aCount }] = await db.select({ count: sql<number>`count(*)` }).from(agentsTable).where(eq(agentsTable.companyId, c.id));
    return buildCompanyResponse(c, null, Number(lCount), Number(aCount));
  }));

  res.json(withCounts);
});

router.get("/companies/:id", async (req, res): Promise<void> => {
  const params = GetCompanyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, params.data.id));
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }

  let location = null;
  if (company.locationId) {
    const [loc] = await db.select().from(locationsTable).where(eq(locationsTable.id, company.locationId));
    location = loc ?? null;
  }

  const [{ count: lCount }] = await db.select({ count: sql<number>`count(*)` }).from(propertiesTable).where(eq(propertiesTable.companyId, company.id));
  const [{ count: aCount }] = await db.select({ count: sql<number>`count(*)` }).from(agentsTable).where(eq(agentsTable.companyId, company.id));

  res.json(buildCompanyResponse(company, location, Number(lCount), Number(aCount)));
});

router.get("/companies/:id/agents", async (req, res): Promise<void> => {
  const params = GetCompanyAgentsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const agents = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.companyId, params.data.id))
    .orderBy(desc(agentsTable.rating));

  res.json(agents.map(a => ({
    id: a.id,
    name: a.name,
    nameBn: a.nameBn ?? null,
    phone: a.phone,
    email: a.email ?? null,
    photoUrl: a.photoUrl ?? null,
    bio: a.bio ?? null,
    companyId: a.companyId ?? null,
    locationId: a.locationId ?? null,
    verified: a.verified,
    specialization: a.specialization,
    listingCount: null,
    rating: a.rating ?? null,
    reviewCount: a.reviewCount,
    experience: a.experience ?? null,
    createdAt: a.createdAt.toISOString(),
  })));
});

router.get("/companies/:id/properties", async (req, res): Promise<void> => {
  const params = GetCompanyPropertiesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const properties = await db
    .select()
    .from(propertiesTable)
    .where(eq(propertiesTable.companyId, params.data.id))
    .orderBy(desc(propertiesTable.createdAt))
    .limit(20);

  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(propertiesTable).where(eq(propertiesTable.companyId, params.data.id));

  res.json({
    data: properties.map(p => formatProperty(p)),
    total: Number(count),
    page: 1,
    limit: 20,
    totalPages: Math.ceil(Number(count) / 20),
  });
});

function formatProperty(p: typeof propertiesTable.$inferSelect) {
  return {
    id: p.id,
    title: p.title,
    titleBn: p.titleBn ?? null,
    description: p.description ?? null,
    purpose: p.purpose,
    type: p.type,
    price: p.price,
    currency: p.currency,
    priceUnit: p.priceUnit ?? null,
    status: p.status,
    bedrooms: p.bedrooms ?? null,
    bathrooms: p.bathrooms ?? null,
    area: p.area ?? null,
    areaUnit: p.areaUnit ?? null,
    floor: p.floor ?? null,
    totalFloors: p.totalFloors ?? null,
    facing: p.facing ?? null,
    furnished: p.furnished ?? null,
    parkingSpots: p.parkingSpots ?? null,
    yearBuilt: p.yearBuilt ?? null,
    locationId: p.locationId,
    address: p.address ?? null,
    latitude: p.latitude ?? null,
    longitude: p.longitude ?? null,
    images: [],
    amenities: p.amenities,
    featured: p.featured,
    verified: p.verified,
    companyId: p.companyId ?? null,
    agentId: p.agentId ?? null,
    viewCount: p.viewCount,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt?.toISOString() ?? null,
  };
}

export { formatProperty };
export default router;
