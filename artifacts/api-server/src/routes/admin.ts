import { Router, type IRouter } from "express";
import {
  db, usersTable, workersTable, serviceRequestsTable,
  reviewsTable, categoriesTable, faqsTable, contactMessagesTable
} from "@workspace/db";
import { eq, count, ilike, or } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { z } from "zod";

const router: IRouter = Router();

// Admin auth middleware
async function requireAdmin(req: any, res: any, next: any): Promise<void> {
  await requireAuth(req, res, () => {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Admin access required" });
      return;
    }
    next();
  });
}

function formatUser(u: any) {
  return {
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    email: u.email,
    phone: u.phone ?? null,
    role: u.role,
    avatarUrl: u.avatarUrl ?? null,
    city: u.city ?? null,
    createdAt: u.createdAt instanceof Date ? u.createdAt.toISOString() : String(u.createdAt),
  };
}

// Admin stats
router.get("/admin/stats", requireAdmin, async (req, res): Promise<void> => {
  const [totalUsers] = await db.select({ count: count() }).from(usersTable);
  const [totalWorkers] = await db.select({ count: count() }).from(workersTable);
  const [activeWorkers] = await db.select({ count: count() }).from(workersTable).where(eq(workersTable.isVerified, true));
  const [pendingVerifications] = await db.select({ count: count() }).from(workersTable).where(eq(workersTable.verificationStatus, "pending"));
  const [totalServices] = await db.select({ count: count() }).from(serviceRequestsTable);
  const [completedServices] = await db.select({ count: count() }).from(serviceRequestsTable).where(eq(serviceRequestsTable.status, "completed"));

  const completedList = await db.select().from(serviceRequestsTable).where(eq(serviceRequestsTable.status, "completed"));
  const totalRevenue = completedList.reduce((sum, s) => sum + (s.price ?? 0), 0);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const allUsers = await db.select().from(usersTable);
  const newUsersThisMonth = allUsers.filter(u => u.createdAt >= monthStart).length;

  res.json({
    totalUsers: totalUsers?.count ?? 0,
    totalWorkers: totalWorkers?.count ?? 0,
    activeWorkers: activeWorkers?.count ?? 0,
    pendingVerifications: pendingVerifications?.count ?? 0,
    totalServices: totalServices?.count ?? 0,
    completedServices: completedServices?.count ?? 0,
    totalRevenue,
    newUsersThisMonth,
  });
});

// List users
router.get("/admin/users", requireAdmin, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page || "1")));
  const limit = 20;
  const offset = (page - 1) * limit;
  const search = req.query.search ? String(req.query.search) : undefined;
  const role = req.query.role ? String(req.query.role) : undefined;

  let users = await db.select().from(usersTable).orderBy(usersTable.createdAt).limit(limit).offset(offset);

  if (search) {
    const s = search.toLowerCase();
    users = users.filter(u =>
      u.firstName.toLowerCase().includes(s) ||
      u.lastName.toLowerCase().includes(s) ||
      u.email.toLowerCase().includes(s)
    );
  }
  if (role) {
    users = users.filter(u => u.role === role);
  }

  const [total] = await db.select({ count: count() }).from(usersTable);

  res.json({
    users: users.map(formatUser),
    total: total?.count ?? 0,
    page,
    totalPages: Math.ceil((total?.count ?? 0) / limit),
  });
});

// Delete user
router.delete("/admin/users/:userId", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const userId = parseInt(raw, 10);
  await db.delete(usersTable).where(eq(usersTable.id, userId));
  res.json({ success: true, message: "User deleted" });
});

// Pending workers
router.get("/admin/workers/pending", requireAdmin, async (req, res): Promise<void> => {
  const workers = await db.select().from(workersTable).where(eq(workersTable.verificationStatus, "pending"));
  const users = await db.select().from(usersTable);
  const cats = await db.select().from(categoriesTable);
  const userMap = new Map(users.map(u => [u.id, u]));
  const catMap = new Map(cats.map(c => [c.id, c]));

  const result = workers.map(w => {
    const u = userMap.get(w.userId);
    const cat = catMap.get(w.categoryId) ?? { name: "General", slug: "general" };
    return {
      id: w.id,
      userId: w.userId,
      firstName: u?.firstName ?? "",
      lastName: u?.lastName ?? "",
      specialty: w.specialty,
      subSpecialty: w.subSpecialty ?? null,
      description: w.description,
      categoryId: w.categoryId,
      categoryName: cat.name,
      categorySlug: cat.slug,
      avatarUrl: u?.avatarUrl ?? null,
      galleryImages: w.galleryImages ?? [],
      rating: 0,
      reviewCount: 0,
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
      isFavorited: false,
      createdAt: w.createdAt instanceof Date ? w.createdAt.toISOString() : String(w.createdAt),
    };
  });

  res.json(result);
});

// Verify worker
router.patch("/admin/workers/:workerId/verify", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.workerId) ? req.params.workerId[0] : req.params.workerId;
  const workerId = parseInt(raw, 10);

  const Schema = z.object({
    status: z.enum(["approved", "rejected"]),
    reason: z.string().optional(),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  await db.update(workersTable)
    .set({
      verificationStatus: parsed.data.status,
      isVerified: parsed.data.status === "approved",
      updatedAt: new Date(),
    })
    .where(eq(workersTable.id, workerId));

  res.json({ success: true, message: `Worker ${parsed.data.status}` });
});

// Delete review
router.delete("/admin/reviews/:reviewId", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.reviewId) ? req.params.reviewId[0] : req.params.reviewId;
  const reviewId = parseInt(raw, 10);
  await db.delete(reviewsTable).where(eq(reviewsTable.id, reviewId));
  res.json({ success: true, message: "Review deleted" });
});

// Create category
router.post("/admin/categories", requireAdmin, async (req, res): Promise<void> => {
  const Schema = z.object({
    name: z.string().min(1),
    slug: z.string().min(1),
    icon: z.string().min(1),
    description: z.string().optional(),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [cat] = await db.insert(categoriesTable).values(parsed.data).returning();
  res.status(201).json({ id: cat.id, name: cat.name, slug: cat.slug, icon: cat.icon, description: cat.description ?? null, workerCount: 0 });
});

// Create FAQ
router.post("/admin/faqs", requireAdmin, async (req, res): Promise<void> => {
  const Schema = z.object({
    question: z.string().min(1),
    answer: z.string().min(1),
    order: z.number().int().optional().default(0),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [faq] = await db.insert(faqsTable).values(parsed.data).returning();
  res.status(201).json({ id: faq.id, question: faq.question, answer: faq.answer, order: faq.order });
});

// List contact messages
router.get("/admin/contacts", requireAdmin, async (req, res): Promise<void> => {
  const msgs = await db.select().from(contactMessagesTable).orderBy(contactMessagesTable.createdAt);
  res.json(msgs.map(m => ({
    id: m.id,
    name: m.name,
    email: m.email,
    subject: m.subject,
    message: m.message,
    createdAt: m.createdAt instanceof Date ? m.createdAt.toISOString() : String(m.createdAt),
  })));
});

export default router;
