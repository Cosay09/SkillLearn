import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/AppError.js";

export async function createReview(userId, { sessionId, rating, comment }) {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      skill: true,
      tutor: { select: { id: true, name: true } },
      learner: { select: { id: true, name: true } },
    },
  });
  if (!session) {
    throw new AppError(404, "NOT_FOUND", "Session not found.");
  }

  const isTutor = session.tutorId === userId;
  if (!isTutor && session.learnerId !== userId) {
    throw new AppError(403, "FORBIDDEN", "This session is not yours.");
  }
  if (session.status !== "completed") {
    throw new AppError(
      409,
      "NOT_COMPLETED",
      "You can review a session after it is completed.",
    );
  }

  const existing = await prisma.review.findUnique({
    where: { sessionId_reviewerId: { sessionId, reviewerId: userId } },
  });
  if (existing) {
    throw new AppError(
      409,
      "ALREADY_REVIEWED",
      "You already reviewed this session.",
    );
  }

  // The reviewee is always the other student, never taken from the client
  const reviewer = isTutor ? session.tutor : session.learner;
  const revieweeId = isTutor ? session.learnerId : session.tutorId;

  const [review] = await prisma.$transaction([
    prisma.review.create({
      data: {
        sessionId,
        reviewerId: userId,
        revieweeId,
        rating,
        comment: comment || null,
      },
    }),
    prisma.notification.create({
      data: {
        userId: revieweeId,
        type: "review",
        content: `${reviewer.name} reviewed your ${session.skill.name} session.`,
      },
    }),
  ]);
  return review;
}

export function listReviews(userId) {
  return prisma.review.findMany({
    where: { revieweeId: userId },
    include: { reviewer: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
}
