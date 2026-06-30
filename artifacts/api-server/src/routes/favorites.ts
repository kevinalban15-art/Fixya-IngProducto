import { Router, type IRouter } from "express";
import { db, favoritesTable, workersTable, usersTable, categoriesTable, reviewsTable } from "@workspace/db";
import { eq, and, avg, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/favorites", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;

  const favs = await db.select().from(favoritesTable).where(eq(favoritesTable.userId, user.id));
  if (favs.length === 0) {
    res.json([]);
    return;
  }

  const cats = await db.select().from(categoriesTable);
  const catMap = new Map(cats.map(c => [c.id, c]));

  const result = await Promise.all(favs.map(async f => {
    const [worker] = await db.select().from(workersTable).where(eq(workersTable.id, f.workerId));
    if (!worker) return null;

    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, worker.userId));
    const ratingResult = await db
      .select({ avg: avg(reviewsTable.rating), count: count() })
      .from(reviewsTable)
      .where(eq(reviewsTable.workerId, worker.id));
    const r = ratingResult[0] ?? { avg: 0, count: 0 };
    const cat = catMap.get(worker.categoryId) ?? { name: "General", slug: "general" };

    return {
      id: worker.id,
      userId: worker.userId,
      firstName: u?.firstName ?? "",
      lastName: u?.lastName ?? "",
      specialty: worker.specialty,
      categoryName: cat.name,
      categorySlug: cat.slug,
      avatarUrl: u?.avatarUrl ?? null,
      rating: Math.round(parseFloat(String(r.avg ?? 0)) * 10) / 10,
      reviewCount: r.count,
      priceFrom: worker.priceFrom,
      experienceYears: worker.experienceYears,
      city: worker.city,
      district: worker.district ?? null,
      isAvailable: worker.isAvailable,
      isVerified: worker.isVerified,
      isFavorited: true,
    };
  }));

  res.json(result.filter(Boolean));
});

router.post("/favorites/:workerId", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.workerId) ? req.params.workerId[0] : req.params.workerId;
  const workerId = parseInt(raw, 10);

  try {
    await db.insert(favoritesTable).values({ userId: user.id, workerId }).onConflictDoNothing();
    res.status(201).json({ success: true, message: "Added to favorites" });
  } catch {
    res.status(400).json({ error: "Could not add favorite" });
  }
});

router.delete("/favorites/:workerId", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.workerId) ? req.params.workerId[0] : req.params.workerId;
  const workerId = parseInt(raw, 10);

  await db.delete(favoritesTable)
    .where(and(eq(favoritesTable.userId, user.id), eq(favoritesTable.workerId, workerId)));

  res.json({ success: true, message: "Removed from favorites" });
});

export default router;
