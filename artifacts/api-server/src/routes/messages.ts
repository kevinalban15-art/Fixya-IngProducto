import { Router, type IRouter } from "express";
import { db, conversationsTable, messagesTable, usersTable } from "@workspace/db";
import { eq, and, or, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { z } from "zod";

const router: IRouter = Router();

router.get("/conversations", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;

  const convs = await db.select().from(conversationsTable)
    .where(or(eq(conversationsTable.user1Id, user.id), eq(conversationsTable.user2Id, user.id)))
    .orderBy(desc(conversationsTable.updatedAt));

  const users = await db.select().from(usersTable);
  const userMap = new Map(users.map(u => [u.id, u]));

  const result = await Promise.all(convs.map(async conv => {
    const otherId = conv.user1Id === user.id ? conv.user2Id : conv.user1Id;
    const other = userMap.get(otherId);

    const lastMsgResult = await db.select().from(messagesTable)
      .where(eq(messagesTable.conversationId, conv.id))
      .orderBy(desc(messagesTable.createdAt))
      .limit(1);

    const unreadResult = await db.select().from(messagesTable)
      .where(and(eq(messagesTable.conversationId, conv.id), eq(messagesTable.isRead, false)));
    const unreadCount = unreadResult.filter(m => m.senderId !== user.id).length;

    const lastMsg = lastMsgResult[0];

    return {
      id: conv.id,
      otherUserId: otherId,
      otherUserName: other ? `${other.firstName} ${other.lastName}` : "Usuario",
      otherUserAvatarUrl: other?.avatarUrl ?? null,
      lastMessage: lastMsg?.content ?? null,
      lastMessageAt: lastMsg?.createdAt ? (lastMsg.createdAt instanceof Date ? lastMsg.createdAt.toISOString() : String(lastMsg.createdAt)) : null,
      unreadCount,
    };
  }));

  res.json(result);
});

router.get("/conversations/:conversationId/messages", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.conversationId) ? req.params.conversationId[0] : req.params.conversationId;
  const conversationId = parseInt(raw, 10);

  const msgs = await db.select().from(messagesTable)
    .where(eq(messagesTable.conversationId, conversationId))
    .orderBy(messagesTable.createdAt);

  // Mark as read
  const user = (req as any).user;
  await db.update(messagesTable)
    .set({ isRead: true })
    .where(and(eq(messagesTable.conversationId, conversationId), eq(messagesTable.isRead, false)));

  const result = msgs.map(m => ({
    id: m.id,
    conversationId: m.conversationId,
    senderId: m.senderId,
    content: m.content,
    isRead: m.isRead,
    createdAt: m.createdAt instanceof Date ? m.createdAt.toISOString() : String(m.createdAt),
  }));

  res.json(result);
});

router.post("/conversations/:conversationId/messages", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.conversationId) ? req.params.conversationId[0] : req.params.conversationId;
  const conversationId = parseInt(raw, 10);

  const Schema = z.object({ content: z.string().min(1) });
  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [msg] = await db.insert(messagesTable).values({
    conversationId,
    senderId: user.id,
    content: parsed.data.content,
  }).returning();

  await db.update(conversationsTable)
    .set({ updatedAt: new Date() })
    .where(eq(conversationsTable.id, conversationId));

  res.status(201).json({
    id: msg.id,
    conversationId: msg.conversationId,
    senderId: msg.senderId,
    content: msg.content,
    isRead: msg.isRead,
    createdAt: msg.createdAt instanceof Date ? msg.createdAt.toISOString() : String(msg.createdAt),
  });
});

router.post("/conversations/start", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const Schema = z.object({ otherUserId: z.number().int() });
  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Find existing conversation
  const existing = await db.select().from(conversationsTable)
    .where(or(
      and(eq(conversationsTable.user1Id, user.id), eq(conversationsTable.user2Id, parsed.data.otherUserId)),
      and(eq(conversationsTable.user1Id, parsed.data.otherUserId), eq(conversationsTable.user2Id, user.id))
    ));

  let conv = existing[0];
  if (!conv) {
    [conv] = await db.insert(conversationsTable).values({
      user1Id: user.id,
      user2Id: parsed.data.otherUserId,
    }).returning();
  }

  const [other] = await db.select().from(usersTable).where(eq(usersTable.id, parsed.data.otherUserId));

  res.status(201).json({
    id: conv.id,
    otherUserId: parsed.data.otherUserId,
    otherUserName: other ? `${other.firstName} ${other.lastName}` : "Usuario",
    otherUserAvatarUrl: other?.avatarUrl ?? null,
    lastMessage: null,
    lastMessageAt: null,
    unreadCount: 0,
  });
});

export default router;
