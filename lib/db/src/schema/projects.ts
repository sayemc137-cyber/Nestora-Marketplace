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

export const projectStatusEnum = pgEnum("project_status", [
  "pre_launch",
  "under_construction",
  "ready",
]);

export const projectTypeEnum = pgEnum("project_type", [
  "apartment",
  "villa",
  "mixed",
  "commercial",
]);

export const projectsTable = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameBn: text("name_bn"),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  status: projectStatusEnum("status").notNull(),
  type: projectTypeEnum("type"),
  minPrice: real("min_price"),
  maxPrice: real("max_price"),
  currency: text("currency").notNull().default("BDT"),
  totalUnits: integer("total_units"),
  availableUnits: integer("available_units"),
  completionDate: text("completion_date"),
  locationId: integer("location_id").notNull(),
  address: text("address"),
  coverUrl: text("cover_url"),
  images: text("images").array().notNull().default([]),
  amenities: text("amenities").array().notNull().default([]),
  developerId: integer("developer_id").notNull(),
  featured: boolean("featured").notNull().default(false),
  latitude: real("latitude"),
  longitude: real("longitude"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProjectSchema = createInsertSchema(projectsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projectsTable.$inferSelect;
