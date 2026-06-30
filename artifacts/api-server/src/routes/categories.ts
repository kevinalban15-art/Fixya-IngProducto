import { Router, type IRouter } from "express";
import { db, categoriesTable, workersTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router: IRouter = Router();

router.get("/categories", async (req, res): Promise<void> => {
  const cats = await db.select().from(categoriesTable).orderBy(categoriesTable.name);

  const workerCounts = await db
    .select({ categoryId: workersTable.categoryId, count: count() })
    .from(workersTable)
    .where(eq(workersTable.isVerified, true))
    .groupBy(workersTable.categoryId);

  const countMap = new Map(workerCounts.map(r => [r.categoryId, r.count]));

  const result = cats.map(c => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    icon: c.icon,
    description: c.description ?? null,
    workerCount: countMap.get(c.id) ?? 0,
  }));

  res.json(result);
});

export default router;
