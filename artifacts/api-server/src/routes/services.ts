import { Router, type IRouter } from "express";
import { db, serviceRequestsTable, workersTable, usersTable, categoriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { z } from "zod";

const router: IRouter = Router();

function formatService(s: any, clientName: string, workerName: string, categoryName: string) {
  return {
    id: s.id,
    clientId: s.clientId,
    workerId: s.workerId,
    clientName,
    workerName,
    categoryName,
    description: s.description,
    address: s.address,
    scheduledAt: s.scheduledAt ? (s.scheduledAt instanceof Date ? s.scheduledAt.toISOString() : String(s.scheduledAt)) : null,
    status: s.status,
    price: s.price ?? null,
    createdAt: s.createdAt instanceof Date ? s.createdAt.toISOString() : String(s.createdAt),
  };
}

router.get("/services", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const role = String(req.query.role || "client");
  const status = req.query.status ? String(req.query.status) : undefined;

  let conditions: any[];
  if (role === "worker") {
    const [worker] = await db.select().from(workersTable).where(eq(workersTable.userId, user.id));
    if (!worker) {
      res.json([]);
      return;
    }
    conditions = [eq(serviceRequestsTable.workerId, worker.id)];
  } else {
    conditions = [eq(serviceRequestsTable.clientId, user.id)];
  }

  if (status) {
    conditions.push(eq(serviceRequestsTable.status, status as any));
  }

  const services = await db.select().from(serviceRequestsTable).where(and(...conditions)).orderBy(serviceRequestsTable.createdAt);

  const users = await db.select().from(usersTable);
  const workers = await db.select().from(workersTable);
  const cats = await db.select().from(categoriesTable);

  const userMap = new Map(users.map(u => [u.id, u]));
  const workerMap = new Map(workers.map(w => [w.id, w]));
  const catMap = new Map(cats.map(c => [c.id, c]));

  const result = services.map(s => {
    const client = userMap.get(s.clientId);
    const worker = workerMap.get(s.workerId);
    const workerUser = worker ? userMap.get(worker.userId) : undefined;
    const cat = catMap.get(s.categoryId);
    return formatService(
      s,
      client ? `${client.firstName} ${client.lastName}` : "Usuario",
      workerUser ? `${workerUser.firstName} ${workerUser.lastName}` : "Trabajador",
      cat?.name ?? "Servicio"
    );
  });

  res.json(result);
});

router.post("/services", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const Schema = z.object({
    workerId: z.number().int(),
    categoryId: z.number().int(),
    description: z.string().min(1),
    address: z.string().min(1),
    scheduledAt: z.string().optional(),
    price: z.number().optional(),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [service] = await db.insert(serviceRequestsTable).values({
    clientId: user.id,
    workerId: parsed.data.workerId,
    categoryId: parsed.data.categoryId,
    description: parsed.data.description,
    address: parsed.data.address,
    scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : undefined,
    price: parsed.data.price,
    status: "pending",
  }).returning();

  const [client] = await db.select().from(usersTable).where(eq(usersTable.id, user.id));
  const [worker] = await db.select().from(workersTable).where(eq(workersTable.id, parsed.data.workerId));
  const workerUser = worker ? (await db.select().from(usersTable).where(eq(usersTable.id, worker.userId)))[0] : undefined;
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, parsed.data.categoryId));

  res.status(201).json(formatService(
    service,
    client ? `${client.firstName} ${client.lastName}` : "Usuario",
    workerUser ? `${workerUser.firstName} ${workerUser.lastName}` : "Trabajador",
    cat?.name ?? "Servicio"
  ));
});

router.get("/services/:serviceId", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.serviceId) ? req.params.serviceId[0] : req.params.serviceId;
  const serviceId = parseInt(raw, 10);

  const [service] = await db.select().from(serviceRequestsTable).where(eq(serviceRequestsTable.id, serviceId));
  if (!service) {
    res.status(404).json({ error: "Service not found" });
    return;
  }

  const [client] = await db.select().from(usersTable).where(eq(usersTable.id, service.clientId));
  const [worker] = await db.select().from(workersTable).where(eq(workersTable.id, service.workerId));
  const workerUser = worker ? (await db.select().from(usersTable).where(eq(usersTable.id, worker.userId)))[0] : undefined;
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, service.categoryId));

  res.json(formatService(
    service,
    client ? `${client.firstName} ${client.lastName}` : "Usuario",
    workerUser ? `${workerUser.firstName} ${workerUser.lastName}` : "Trabajador",
    cat?.name ?? "Servicio"
  ));
});

router.patch("/services/:serviceId", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.serviceId) ? req.params.serviceId[0] : req.params.serviceId;
  const serviceId = parseInt(raw, 10);

  const Schema = z.object({
    status: z.enum(["accepted", "in_progress", "completed", "cancelled"]).optional(),
    price: z.number().optional(),
  });

  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [service] = await db.update(serviceRequestsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(serviceRequestsTable.id, serviceId))
    .returning();

  if (!service) {
    res.status(404).json({ error: "Service not found" });
    return;
  }

  const [client] = await db.select().from(usersTable).where(eq(usersTable.id, service.clientId));
  const [worker] = await db.select().from(workersTable).where(eq(workersTable.id, service.workerId));
  const workerUser = worker ? (await db.select().from(usersTable).where(eq(usersTable.id, worker.userId)))[0] : undefined;
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, service.categoryId));

  res.json(formatService(
    service,
    client ? `${client.firstName} ${client.lastName}` : "Usuario",
    workerUser ? `${workerUser.firstName} ${workerUser.lastName}` : "Trabajador",
    cat?.name ?? "Servicio"
  ));
});

export default router;
