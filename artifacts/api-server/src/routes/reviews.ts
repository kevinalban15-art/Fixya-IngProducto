import { Router, type IRouter } from "express";
import { db, reviewsTable, usersTable, workersTable } from "@workspace/db";
import { eq, and, asc, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { z } from "zod";

const router: IRouter = Router();

function formatReview(r: any, clientName: string, clientAvatarUrl: string | null) {
  return {
    id: r.id,
    clientId: r.clientId,
    workerId: r.workerId,
    clientName,
    clientAvatarUrl,
    rating: r.rating,
    comment: r.comment,
    serviceName: r.serviceName,
    workerReply: r.workerReply ?? null,
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
  };
}

router.get("/reviews", async (req, res): Promise<void> => {
  const workerId = parseInt(String(req.query.workerId || "0"));
  if (!workerId) {
    res.status(400).json({ error: "workerId is required" });
    return;
  }

  const sort = String(req.query.sort || "recent");
  const orderBy = sort === "best"
    ? [desc(reviewsTable.rating), desc(reviewsTable.createdAt)]
    : sort === "worst"
    ? [asc(reviewsTable.rating), desc(reviewsTable.createdAt)]
    : [desc(reviewsTable.createdAt)];

  const reviews = await db.select().from(reviewsTable)
    .where(eq(reviewsTable.workerId, workerId))
    .orderBy(...orderBy);

  const users = await db.select().from(usersTable);
  const userMap = new Map(users.map(u => [u.id, u]));

  const result = reviews.map(r => {
    const client = userMap.get(r.clientId);
    return formatReview(r, client ? `${client.firstName} ${client.lastName}` : "Usuario", client?.avatarUrl ?? null);
  });

  res.json(result);
});

router.post("/reviews", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const Schema = z.object({
    workerId: z.number().int(),
    serviceRequestId: z.number().int(),
    rating: z.number().int().min(1).max(5),
    comment: z.string().min(1),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [review] = await db.insert(reviewsTable).values({
    clientId: user.id,
    workerId: parsed.data.workerId,
    serviceRequestId: parsed.data.serviceRequestId,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    serviceName: "Servicio contratado",
  }).returning();

  res.status(201).json(formatReview(review, `${user.firstName} ${user.lastName}`, user.avatarUrl ?? null));
});

router.post("/reviews/:reviewId/reply", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.reviewId) ? req.params.reviewId[0] : req.params.reviewId;
  const reviewId = parseInt(raw, 10);

  const Schema = z.object({ reply: z.string().min(1) });
  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [review] = await db.update(reviewsTable)
    .set({ workerReply: parsed.data.reply })
    .where(eq(reviewsTable.id, reviewId))
    .returning();

  if (!review) {
    res.status(404).json({ error: "Review not found" });
    return;
  }

  const [client] = await db.select().from(usersTable).where(eq(usersTable.id, review.clientId));
  res.json(formatReview(review, client ? `${client.firstName} ${client.lastName}` : "Usuario", client?.avatarUrl ?? null));
});

export default router;
