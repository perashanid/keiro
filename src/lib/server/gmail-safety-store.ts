import { prisma } from "@/lib/server/prisma";

// Database-backed store for the two things that MUST be checked server-side on
// every send, regardless of who's calling: the suppression list (an
// unsubscribe link is clicked from someone's inbox, outside our app) and the
// daily send counter. Lives in Postgres so it holds across serverless
// invocations and redeploys.

export const DAILY_SEND_LIMIT = 300;

export async function isSuppressed(email: string): Promise<boolean> {
  const row = await prisma.emailSuppression.findUnique({ where: { email: email.toLowerCase() } });
  return row !== null;
}

export async function addSuppression(email: string): Promise<void> {
  const normalized = email.toLowerCase();
  await prisma.emailSuppression.upsert({ where: { email: normalized }, create: { email: normalized }, update: {} });
}

export async function getSuppressionCount(): Promise<number> {
  return prisma.emailSuppression.count();
}

/** Start of the current day, UTC: the same day boundary the limit always used. */
function startOfTodayUtc(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export async function getSentToday(): Promise<number> {
  return prisma.emailSend.count({ where: { sentAt: { gte: startOfTodayUtc() } } });
}

export async function recordSend(): Promise<void> {
  await prisma.emailSend.create({ data: {} });
}
