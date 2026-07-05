import { Router, type IRouter } from "express";
import { eq, like, and, isNull } from "drizzle-orm";
import { db, locationsTable } from "@workspace/db";
import {
  ListLocationsQueryParams,
  GetLocationParams,
  GetLocationChildrenParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/locations", async (req, res): Promise<void> => {
  const parsed = ListLocationsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { type, parentId, search } = parsed.data;

  const conditions = [];
  if (type) conditions.push(eq(locationsTable.type, type as "country" | "division" | "district" | "upazila" | "area" | "road"));
  if (parentId != null) conditions.push(eq(locationsTable.parentId, parentId));
  if (search) conditions.push(like(locationsTable.name, `%${search}%`));

  const locations = await db
    .select()
    .from(locationsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(locationsTable.name);

  res.json(locations.map(loc => ({
    id: loc.id,
    name: loc.name,
    nameBn: loc.nameBn ?? null,
    type: loc.type,
    slug: loc.slug,
    parentId: loc.parentId ?? null,
    postalCode: loc.postalCode ?? null,
    propertyCount: null,
  })));
});

router.get("/locations/:id", async (req, res): Promise<void> => {
  const params = GetLocationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [loc] = await db
    .select()
    .from(locationsTable)
    .where(eq(locationsTable.id, params.data.id));

  if (!loc) {
    res.status(404).json({ error: "Location not found" });
    return;
  }

  res.json({
    id: loc.id,
    name: loc.name,
    nameBn: loc.nameBn ?? null,
    type: loc.type,
    slug: loc.slug,
    parentId: loc.parentId ?? null,
    postalCode: loc.postalCode ?? null,
    propertyCount: null,
  });
});

router.get("/locations/:id/children", async (req, res): Promise<void> => {
  const params = GetLocationChildrenParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const children = await db
    .select()
    .from(locationsTable)
    .where(eq(locationsTable.parentId, params.data.id))
    .orderBy(locationsTable.name);

  res.json(children.map(loc => ({
    id: loc.id,
    name: loc.name,
    nameBn: loc.nameBn ?? null,
    type: loc.type,
    slug: loc.slug,
    parentId: loc.parentId ?? null,
    postalCode: loc.postalCode ?? null,
    propertyCount: null,
  })));
});

export default router;
