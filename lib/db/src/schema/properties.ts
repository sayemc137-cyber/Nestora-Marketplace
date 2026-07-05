import {
  pgTable,
  serial,
  text,
  integer,
  real,
  boolean,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const propertyPurposeEnum = pgEnum("property_purpose", ["buy", "rent"]);
export const propertyTypeEnum = pgEnum("property_type", [
  "apartment",
  "house",
  "plot",
  "commercial",
  "villa",
]);
export const propertyStatusEnum = pgEnum("property_status", [
  "active",
  "pending",
  "sold",
  "rented",
  "inactive",
]);
export const areaUnitEnum = pgEnum("area_unit", ["sqft", "sqm", "katha", "bigha"]);
export const furnishedEnum = pgEnum("furnished_status", [
  "furnished",
  "semi_furnished",
  "unfurnished",
]);
export const priceUnitEnum = pgEnum("price_unit", [
  "total",
  "per_sqft",
  "per_month",
]);

export const propertiesTable = pgTable("properties", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  titleBn: text("title_bn"),
  description: text("description"),
  purpose: propertyPurposeEnum("purpose").notNull(),
  type: propertyTypeEnum("type").notNull(),
  price: real("price").notNull(),
  currency: text("currency").notNull().default("BDT"),
  priceUnit: priceUnitEnum("price_unit"),
  status: propertyStatusEnum("status").notNull().default("active"),
  bedrooms: integer("bedrooms"),
  bathrooms: integer("bathrooms"),
  area: real("area"),
  areaUnit: areaUnitEnum("area_unit"),
  floor: integer("floor"),
  totalFloors: integer("total_floors"),
  facing: text("facing"),
  furnished: furnishedEnum("furnished"),
  parkingSpots: integer("parking_spots"),
  yearBuilt: integer("year_built"),
  locationId: integer("location_id").notNull(),
  address: text("address"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  amenities: text("amenities").array().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  verified: boolean("verified").notNull().default(false),
  companyId: integer("company_id"),
  agentId: integer("agent_id"),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const propertyImagesTable = pgTable("property_images", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull(),
  url: text("url").notNull(),
  caption: text("caption"),
  isPrimary: boolean("is_primary").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  viewCount: true,
});
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
export type PropertyImage = typeof propertyImagesTable.$inferSelect;
