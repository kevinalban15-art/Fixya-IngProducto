import {
  pgTable, serial, integer, varchar, text, real, boolean,
  timestamp, pgEnum, jsonb
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { usersTable } from "./users";
import { categoriesTable } from "./categories";

export const verificationStatusEnum = pgEnum("verification_status", ["pending", "approved", "rejected"]);

export const workersTable = pgTable("workers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }).unique(),
  categoryId: integer("category_id").notNull().references(() => categoriesTable.id),
  specialty: varchar("specialty", { length: 200 }).notNull(),
  subSpecialty: varchar("sub_specialty", { length: 200 }),
  description: text("description").notNull(),
  experienceYears: integer("experience_years").notNull().default(0),
  city: varchar("city", { length: 100 }).notNull(),
  district: varchar("district", { length: 100 }),
  schedule: varchar("schedule", { length: 200 }),
  priceFrom: real("price_from").notNull().default(0),
  languages: jsonb("languages").$type<string[]>().default(["Español"]),
  servicesOffered: jsonb("services_offered").$type<string[]>().default([]),
  certifications: jsonb("certifications").$type<string[]>().default([]),
  paymentMethods: jsonb("payment_methods").$type<string[]>().default(["Efectivo"]),
  galleryImages: jsonb("gallery_images").$type<string[]>().default([]),
  isAvailable: boolean("is_available").notNull().default(true),
  isVerified: boolean("is_verified").notNull().default(false),
  verificationStatus: verificationStatusEnum("verification_status").notNull().default("pending"),
  completedJobs: integer("completed_jobs").notNull().default(0),
  clientCount: integer("client_count").notNull().default(0),
  profileViews: integer("profile_views").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertWorkerSchema = createInsertSchema(workersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertWorker = z.infer<typeof insertWorkerSchema>;
export type Worker = typeof workersTable.$inferSelect;
