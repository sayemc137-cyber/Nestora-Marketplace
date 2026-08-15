import { Router, type IRouter } from "express";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { db, propertiesTable, propertyImagesTable, companiesTable, agentsTable, locationsTable } from "@workspace/db";
import {
  ListPropertiesQueryParams,
  CreatePropertyBody,
  GetFeaturedPropertiesQueryParams,
  GetRecentPropertiesQueryParams,
  GetPropertyParams,
  UpdatePropertyParams,
  UpdatePropertyBody,
  DeletePropertyParams,
  GetSimilarPropertiesParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

async function buildFullProperty(p: typeof propertiesTable.$inferSelect) {
  const images = await db.select().from(propertyImagesTable).where(eq(propertyImagesTable.propertyId, p.id)).orderBy(propertyImagesTable.sortOrder);

  let location = null;
  if (p.locationId) {
    const [loc] = await db.select().from(locationsTable).where(eq(locationsTable.id, p.locationId));
    location = loc ?? null;
  }

  let company = null;
  if (p.companyId) {
    const [c] = await db.select().from(companiesTable).where(eq(companiesTable.id, p.companyId));
    company = c ?? null;
  }

  let agent = null;
  if (p.agentId) {
    const [a] = await db.select().from(agentsTable).where(eq(agentsTable.id, p.agentId));
    agent = a ?? null;
  }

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
    address: p.address ?? null,
    latitude: p.latitude ?? null,
    longitude: p.longitude ?? null,
    images: images.map(img => ({
      id: img.id,
      url: img.url,
      caption: img.caption ?? null,
      isPrimary: img.isPrimary,
    })),
    amenities: p.amenities,
    featured: p.featured,
    verified: p.verified,
    companyId: p.companyId ?? null,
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
    agentId: p.agentId ?? null,
    agent: agent ? {
      id: agent.id,
      name: agent.name,
      nameBn: agent.nameBn ?? null,
      phone: agent.phone,
      email: agent.email ?? null,
      photoUrl: agent.photoUrl ?? null,
      bio: agent.bio ?? null,
      companyId: agent.companyId ?? null,
      locationId: agent.locationId ?? null,
      verified: agent.verified,
      specialization: agent.specialization,
      listingCount: null,
      rating: agent.rating ?? null,
      reviewCount: agent.reviewCount,
      experience: agent.experience ?? null,
      createdAt: agent.createdAt.toISOString(),
    } : undefined,
    viewCount: p.viewCount,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt?.toISOString() ?? null,
  };
}

router.get("/properties", async (req, res): Promise<void> => {
  const parsed = ListPropertiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { purpose, type, locationId, minPrice, maxPrice, minBeds, maxBeds, featured, companyId, agentId, page, limit } = parsed.data;
  const pageNum = page ?? 1;
  const limitNum = limit ?? 20;
  const offset = (pageNum - 1) * limitNum;

  const conditions = [eq(propertiesTable.status, "active")];
  if (purpose) conditions.push(eq(propertiesTable.purpose, purpose as "buy" | "rent"));
  if (type) conditions.push(eq(propertiesTable.type, type as "apartment" | "house" | "plot" | "commercial" | "villa"));
  if (locationId != null) conditions.push(eq(propertiesTable.locationId, locationId));
  if (minPrice != null) conditions.push(gte(propertiesTable.price, minPrice));
  if (maxPrice != null) conditions.push(lte(propertiesTable.price, maxPrice));
  if (minBeds != null) conditions.push(gte(propertiesTable.bedrooms, minBeds));
  if (maxBeds != null) conditions.push(lte(propertiesTable.bedrooms, maxBeds));
  if (featured != null) conditions.push(eq(propertiesTable.featured, featured));
  if (companyId != null) conditions.push(eq(propertiesTable.companyId, companyId));
  if (agentId != null) conditions.push(eq(propertiesTable.agentId, agentId));

  const [properties, [{ total }]] = await Promise.all([
    db.select().from(propertiesTable).where(and(...conditions)).orderBy(desc(propertiesTable.createdAt)).limit(limitNum).offset(offset),
    db.select({ total: sql<number>`count(*)` }).from(propertiesTable).where(and(...conditions)),
  ]);

  const totalCount = Number(total);

  const withDetails = await Promise.all(properties.map(buildFullProperty));

  res.json({
    data: withDetails,
    total: totalCount,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(totalCount / limitNum),
  });
});

router.post("/properties", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const priceUnit =
    parsed.data.priceUnit === "total" ||
    parsed.data.priceUnit === "per_sqft" ||
    parsed.data.priceUnit === "per_month"
      ? parsed.data.priceUnit
      : null;
  const areaUnit =
    parsed.data.areaUnit === "sqft" ||
    parsed.data.areaUnit === "sqm" ||
    parsed.data.areaUnit === "katha" ||
    parsed.data.areaUnit === "bigha"
      ? parsed.data.areaUnit
      : null;
  const furnished =
    parsed.data.furnished === "furnished" ||
    parsed.data.furnished === "semi_furnished" ||
    parsed.data.furnished === "unfurnished"
      ? parsed.data.furnished
      : null;
  const [property] = await db.insert(propertiesTable).values({
    ...parsed.data,
    priceUnit,
    areaUnit,
    furnished,
  }).returning();
  res.status(201).json(await buildFullProperty(property));
});

router.get("/properties/featured", async (req, res): Promise<void> => {
  const parsed = GetFeaturedPropertiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const limit = parsed.data.limit ?? 8;

  const properties = await db.select().from(propertiesTable)
    .where(and(eq(propertiesTable.featured, true), eq(propertiesTable.status, "active")))
    .orderBy(desc(propertiesTable.createdAt)).limit(limit);

  const withDetails = await Promise.all(properties.map(buildFullProperty));
  res.json(withDetails);
});

router.get("/properties/recent", async (req, res): Promise<void> => {
  const parsed = GetRecentPropertiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const limit = parsed.data.limit ?? 12;

  const properties = await db.select().from(propertiesTable)
    .where(eq(propertiesTable.status, "active"))
    .orderBy(desc(propertiesTable.createdAt)).limit(limit);

  const withDetails = await Promise.all(properties.map(buildFullProperty));
  res.json(withDetails);
});

router.get("/properties/:id", async (req, res): Promise<void> => {
  const params = GetPropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, params.data.id));
  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  // Increment view count
  await db.update(propertiesTable).set({ viewCount: property.viewCount + 1 }).where(eq(propertiesTable.id, property.id));

  res.json(await buildFullProperty(property));
});

router.patch("/properties/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdatePropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [property] = await db.update(propertiesTable).set({
    ...parsed.data,
    title: parsed.data.title ?? undefined,
    price: parsed.data.price ?? undefined,
    status: parsed.data.status ?? undefined,
    featured: parsed.data.featured ?? undefined,
  }).where(eq(propertiesTable.id, params.data.id)).returning();
  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.json(await buildFullProperty(property));
});

router.delete("/properties/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeletePropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [property] = await db.delete(propertiesTable).where(eq(propertiesTable.id, params.data.id)).returning();
  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/properties/:id/similar", async (req, res): Promise<void> => {
  const params = GetSimilarPropertiesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [source] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, params.data.id));
  if (!source) {
    res.json([]);
    return;
  }

  const similar = await db.select().from(propertiesTable)
    .where(and(
      eq(propertiesTable.locationId, source.locationId),
      eq(propertiesTable.type, source.type),
      eq(propertiesTable.status, "active"),
    ))
    .orderBy(desc(propertiesTable.createdAt))
    .limit(4);

  const withDetails = await Promise.all(similar.filter(p => p.id !== source.id).slice(0, 4).map(buildFullProperty));
  res.json(withDetails);
});

export default router;
