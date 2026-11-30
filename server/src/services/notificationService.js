import { prisma } from "../lib/prisma.js";

export async function list(userId) {
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);
  return { notifications, unreadCount };
}

export function markAllRead(userId) {
  return prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}

export function markRead(userId, id) {
  // Matching on userId means nobody can mark someone else's notification
  return prisma.notification.updateMany({
    where: { id, userId },
    data: { isRead: true },
  });
}
