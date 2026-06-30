import { pgTable, serial, integer, text, timestamp, check } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { usersTable } from "./users";
import { workersTable } from "./workers";
import { sql } from "drizzle-orm";

export const reviewsTable = pgTable("reviews", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  workerId: integer("worker_id").notNull().references(() => workersTable.id, { onDelete: "cascade" }),
  serviceRequestId: integer("service_request_id"),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  serviceName: text("service_name").notNull().default("Servicio general"),
  workerReply: text("worker_reply"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  check("rating_range", sql`${table.rating} >= 1 AND ${table.rating} <= 5`),
]);

export const insertReviewSchema = createInsertSchema(reviewsTable).omit({ id: true, createdAt: true, workerReply: true });
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviewsTable.$inferSelect;
