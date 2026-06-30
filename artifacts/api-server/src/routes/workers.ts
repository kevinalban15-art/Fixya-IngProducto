import { Router, type IRouter } from "express";
import { db, workersTable, usersTable, categoriesTable, favoritesTable, reviewsTable } from "@workspace/db";
import { eq, and, gte, lte, ilike, or, sql, count, avg } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { z } from "zod";

const router: IRouter = Router();

function formatWorkerCard(w: any, categoryName: string, categorySlug: string, rating: number, reviewCount: number, isFavorited: boolean) {
  return {
    id: w.id,
    userId: w.userId,
    firstName: w.firstName,
    lastName: w.lastName,
    specialty: w.specialty,
    categoryName,
    categorySlug,
    avatarUrl: w.avatarUrl ?? null,
    rating,
    reviewCount,
    priceFrom: w.priceFrom,
    experienceYears: w.experienceYears,
    city: w.city,
    district: w.district ?? null,
    isAvailable: w.isAvailable,
    isVerified: w.isVerified,
    isFavorited,
  };
}

function formatWorkerProfile(w: any, u: any, cat: any, rating: number, reviewCount: number, isFavorited: boolean) {
  return {
    id: w.id,
    userId: w.userId,
    firstName: u.firstName,
    lastName: u.lastName,
    specialty: w.specialty,
    subSpecialty: w.subSpecialty ?? null,
    description: w.description,
    categoryId: w.categoryId,
    categoryName: cat.name,
    categorySlug: cat.slug,
    avatarUrl: u.avatarUrl ?? null,
    galleryImages: w.galleryImages ?? [],
    rating,
    reviewCount,
    priceFrom: w.priceFrom,
    experienceYears: w.experienceYears,
    city: w.city,
    district: w.district ?? null,
    languages: w.languages ?? ["Español"],
    schedule: w.schedule ?? null,
    completedJobs: w.completedJobs,
    clientCount: w.clientCount,
    certifications: w.certifications ?? [],
    servicesOffered: w.servicesOffered ?? [],
    paymentMethods: w.paymentMethods ?? ["Efectivo"],
    isAvailable: w.isAvailable,
    isVerified: w.isVerified,
    verificationStatus: w.verificationStatus,
    isFavorited,
    createdAt: w.createdAt instanceof Date ? w.createdAt.toISOString() : String(w.createdAt),
  };
}

router.get("/workers", async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page || "1")));
  const limit = Math.min(50, parseInt(String(req.query.limit || "12")));
  const offset = (page - 1) * limit;

  const currentUser = (req as any).user;

  // Build base query
  const conditions: any[] = [eq(workersTable.verificationStatus, "approved")];

  if (req.query.category) {
    const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, String(req.query.category)));
    if (cat[0]) conditions.push(eq(workersTable.categoryId, cat[0].id));
  }
  if (req.query.city) {
    conditions.push(ilike(workersTable.city, `%${req.query.city}%`));
  }
  if (req.query.district) {
    conditions.push(ilike(workersTable.district, `%${req.query.district}%`));
  }
  if (req.query.minPrice) {
    conditions.push(gte(workersTable.priceFrom, parseFloat(String(req.query.minPrice))));
  }
  if (req.query.maxPrice) {
    conditions.push(lte(workersTable.priceFrom, parseFloat(String(req.query.maxPrice))));
  }
  if (req.query.availableNow === "true") {
    conditions.push(eq(workersTable.isAvailable, true));
  }
  if (req.query.verified === "true") {
    conditions.push(eq(workersTable.isVerified, true));
  }

  const whereClause = and(...conditions);

  const totalResult = await db
    .select({ count: count() })
    .from(workersTable)
    .where(whereClause);
  const total = totalResult[0]?.count ?? 0;

  const workers = await db
    .select({
      id: workersTable.id,
      userId: workersTable.userId,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      avatarUrl: usersTable.avatarUrl,
      specialty: workersTable.specialty,
      categoryId: workersTable.categoryId,
      priceFrom: workersTable.priceFrom,
      experienceYears: workersTable.experienceYears,
      city: workersTable.city,
      district: workersTable.district,
      isAvailable: workersTable.isAvailable,
      isVerified: workersTable.isVerified,
    })
    .from(workersTable)
    .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
    .where(whereClause)
    .limit(limit)
    .offset(offset);

  // Get ratings and category info
  const ratingMap = new Map<number, { rating: number; count: number }>();
  if (workers.length > 0) {
    const workerIds = workers.map(w => w.id);
    const ratings = await db
      .select({ workerId: reviewsTable.workerId, avg: avg(reviewsTable.rating), count: count() })
      .from(reviewsTable)
      .where(sql`${reviewsTable.workerId} = ANY(${sql.raw(`ARRAY[${workerIds.join(",")}]`)})`)
      .groupBy(reviewsTable.workerId);
    ratings.forEach(r => ratingMap.set(r.workerId, { rating: parseFloat(String(r.avg ?? 0)), count: r.count }));
  }

  const cats = await db.select().from(categoriesTable);
  const catMap = new Map(cats.map(c => [c.id, c]));

  let favSet = new Set<number>();
  if (currentUser) {
    const favs = await db.select().from(favoritesTable).where(eq(favoritesTable.userId, currentUser.id));
    favSet = new Set(favs.map(f => f.workerId));
  }

  const result = workers.map(w => {
    const cat = catMap.get(w.categoryId) ?? { name: "General", slug: "general" };
    const r = ratingMap.get(w.id) ?? { rating: 0, count: 0 };
    return formatWorkerCard(
      w, cat.name, cat.slug,
      Math.round(r.rating * 10) / 10,
      r.count,
      favSet.has(w.id)
    );
  });

  res.json({
    workers: result,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
});

router.post("/workers/register", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const Schema = z.object({
    specialty: z.string().min(1),
    subSpecialty: z.string().optional(),
    description: z.string().min(1),
    categoryId: z.number().int(),
    experienceYears: z.number().int().min(0).default(0),
    city: z.string().min(1),
    district: z.string().optional(),
    schedule: z.string().optional(),
    priceFrom: z.number().min(0).default(0),
    languages: z.array(z.string()).optional(),
    servicesOffered: z.array(z.string()).optional(),
    certifications: z.array(z.string()).optional(),
    paymentMethods: z.array(z.string()).optional(),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [worker] = await db.insert(workersTable).values({
    userId: user.id,
    ...parsed.data,
    verificationStatus: "pending",
  }).returning();

  const [u] = await db.select().from(usersTable).where(eq(usersTable.id, user.id));
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, parsed.data.categoryId));

  res.status(201).json(formatWorkerProfile(worker, u, cat ?? { name: "General", slug: "general" }, 0, 0, false));
});

router.get("/workers/me", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const [worker] = await db.select().from(workersTable).where(eq(workersTable.userId, user.id));
  if (!worker) {
    res.status(404).json({ error: "Worker profile not found" });
    return;
  }

  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, worker.categoryId));
  const ratingResult = await db
    .select({ avg: avg(reviewsTable.rating), count: count() })
    .from(reviewsTable)
    .where(eq(reviewsTable.workerId, worker.id));
  const r = ratingResult[0] ?? { avg: 0, count: 0 };

  res.json(formatWorkerProfile(worker, user, cat ?? { name: "General", slug: "general" },
    Math.round(parseFloat(String(r.avg ?? 0)) * 10) / 10, r.count, false));
});

router.patch("/workers/me", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const [worker] = await db.select().from(workersTable).where(eq(workersTable.userId, user.id));
  if (!worker) {
    res.status(404).json({ error: "Worker profile not found" });
    return;
  }

  const Schema = z.object({
    specialty: z.string().optional(),
    subSpecialty: z.string().optional(),
    description: z.string().optional(),
    schedule: z.string().optional(),
    priceFrom: z.number().optional(),
    languages: z.array(z.string()).optional(),
    servicesOffered: z.array(z.string()).optional(),
    certifications: z.array(z.string()).optional(),
    paymentMethods: z.array(z.string()).optional(),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db.update(workersTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(workersTable.id, worker.id))
    .returning();

  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, updated.categoryId));
  const ratingResult = await db
    .select({ avg: avg(reviewsTable.rating), count: count() })
    .from(reviewsTable)
    .where(eq(reviewsTable.workerId, updated.id));
  const r = ratingResult[0] ?? { avg: 0, count: 0 };

  res.json(formatWorkerProfile(updated, user, cat ?? { name: "General", slug: "general" },
    Math.round(parseFloat(String(r.avg ?? 0)) * 10) / 10, r.count, false));
});

router.get("/workers/me/stats", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const [worker] = await db.select().from(workersTable).where(eq(workersTable.userId, user.id));
  if (!worker) {
    res.status(404).json({ error: "Worker profile not found" });
    return;
  }

  const { serviceRequestsTable } = await import("@workspace/db");
  const services = await db.select().from(serviceRequestsTable).where(eq(serviceRequestsTable.workerId, worker.id));

  const pending = services.filter(s => s.status === "pending").length;
  const inProgress = services.filter(s => s.status === "in_progress").length;
  const completed = services.filter(s => s.status === "completed").length;
  const totalEarnings = services.filter(s => s.status === "completed").reduce((sum, s) => sum + (s.price ?? 0), 0);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthlyEarnings = services
    .filter(s => s.status === "completed" && s.createdAt >= monthStart)
    .reduce((sum, s) => sum + (s.price ?? 0), 0);

  const ratingResult = await db
    .select({ avg: avg(reviewsTable.rating), count: count() })
    .from(reviewsTable)
    .where(eq(reviewsTable.workerId, worker.id));
  const r = ratingResult[0] ?? { avg: 0, count: 0 };

  res.json({
    totalServices: services.length,
    pendingServices: pending,
    inProgressServices: inProgress,
    completedServices: completed,
    totalEarnings,
    monthlyEarnings,
    rating: Math.round(parseFloat(String(r.avg ?? 0)) * 10) / 10,
    reviewCount: r.count,
    profileViews: worker.profileViews,
  });
});

router.patch("/workers/me/availability", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const [worker] = await db.select().from(workersTable).where(eq(workersTable.userId, user.id));
  if (!worker) {
    res.status(404).json({ error: "Worker profile not found" });
    return;
  }

  const { isAvailable } = req.body;
  if (typeof isAvailable !== "boolean") {
    res.status(400).json({ error: "isAvailable must be boolean" });
    return;
  }

  await db.update(workersTable).set({ isAvailable, updatedAt: new Date() }).where(eq(workersTable.id, worker.id));
  res.json({ success: true, message: "Availability updated" });
});

router.get("/workers/:workerId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.workerId) ? req.params.workerId[0] : req.params.workerId;
  const workerId = parseInt(raw, 10);
  if (isNaN(workerId)) {
    res.status(400).json({ error: "Invalid worker ID" });
    return;
  }

  const [worker] = await db.select().from(workersTable).where(eq(workersTable.id, workerId));
  if (!worker) {
    res.status(404).json({ error: "Worker not found" });
    return;
  }

  // Increment profile views
  await db.update(workersTable)
    .set({ profileViews: worker.profileViews + 1 })
    .where(eq(workersTable.id, workerId));

  const [u] = await db.select().from(usersTable).where(eq(usersTable.id, worker.userId));
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, worker.categoryId));
  const ratingResult = await db
    .select({ avg: avg(reviewsTable.rating), count: count() })
    .from(reviewsTable)
    .where(eq(reviewsTable.workerId, worker.id));
  const r = ratingResult[0] ?? { avg: 0, count: 0 };

  const currentUser = (req as any).user;
  let isFavorited = false;
  if (currentUser) {
    const fav = await db.select().from(favoritesTable)
      .where(and(eq(favoritesTable.userId, currentUser.id), eq(favoritesTable.workerId, worker.id)));
    isFavorited = fav.length > 0;
  }

  res.json(formatWorkerProfile(worker, u, cat ?? { name: "General", slug: "general" },
    Math.round(parseFloat(String(r.avg ?? 0)) * 10) / 10, r.count, isFavorited));
});

export default router;
