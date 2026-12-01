import "server-only";
import type { Prisma } from "@/generated/prisma/client";

export async function lockUntilCommit(tx: Prisma.TransactionClient, key: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))`;
}
