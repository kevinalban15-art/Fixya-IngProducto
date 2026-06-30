import { Router, type IRouter } from "express";
import { db, faqsTable, contactMessagesTable, workersTable, serviceRequestsTable, reviewsTable } from "@workspace/db";
import { eq, count, avg, sql } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

// Contact form
router.post("/contact", async (req, res): Promise<void> => {
  const Schema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    subject: z.string().min(1),
    message: z.string().min(1),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  await db.insert(contactMessagesTable).values(parsed.data);
  res.json({ success: true, message: "Message sent successfully" });
});

// FAQs
router.get("/faqs", async (req, res): Promise<void> => {
  const faqs = await db.select().from(faqsTable).orderBy(faqsTable.order, faqsTable.id);
  res.json(faqs.map(f => ({
    id: f.id,
    question: f.question,
    answer: f.answer,
    order: f.order,
  })));
});

// Platform stats
router.get("/stats/platform", async (req, res): Promise<void> => {
  const [workerResult] = await db.select({ count: count() }).from(workersTable)
    .where(eq(workersTable.verificationStatus, "approved"));

  const [jobResult] = await db.select({ count: count() }).from(serviceRequestsTable)
    .where(eq(serviceRequestsTable.status, "completed"));

  const [ratingResult] = await db.select({ avg: avg(reviewsTable.rating) }).from(reviewsTable);

  // Count unique cities
  const cities = await db.selectDistinct({ city: workersTable.city }).from(workersTable);

  res.json({
    workerCount: workerResult?.count ?? 0,
    completedJobs: jobResult?.count ?? 0,
    averageRating: Math.round(parseFloat(String(ratingResult?.avg ?? 4.9)) * 10) / 10 || 4.9,
    cityCount: cities.length || 1,
  });
});

export default router;
