import { pgTable, serial, text, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const agentsTable = pgTable("agents", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameBn: text("name_bn"),
  phone: text("phone").notNull(),
  email: text("email"),
  photoUrl: text("photo_url"),
  bio: text("bio"),
  companyId: integer("company_id"),
  locationId: integer("location_id"),
  verified: boolean("verified").notNull().default(false),
  specialization: text("specialization").array().notNull().default([]),
  rating: real("rating"),
  reviewCount: integer("review_count").notNull().default(0),
  experience: integer("experience"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAgentSchema = createInsertSchema(agentsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type Agent = typeof agentsTable.$inferSelect;
