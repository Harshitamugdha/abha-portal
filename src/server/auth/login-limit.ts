import "server-only";
import { db } from "@/server/db";
import { ApiError } from "@/server/http";
import { lockUntilCommit } from "@/server/lock";

const MAX_LOGIN_ATTEMPTS = 5;
const MAX_SIGNUPS = 10;
const WINDOW_MS = 10 * 60 * 1000;

export async function takeLoginAttempt(key: string) {
  await takeAttempt(key, MAX_LOGIN_ATTEMPTS);
}

export async function takeSignupAttempt(ip: string) {
  await takeAttempt("signup:" + ip, MAX_SIGNUPS);
}

async function takeAttempt(key: string, maxAttempts: number) {
  const windowStart = new Date(Date.now() - WINDOW_MS);

  const allowed = await db.$transaction(async (tx) => {
    await lockUntilCommit(tx, "login:" + key);

    await tx.loginAttempt.deleteMany({ where: { key: key, createdAt: { lt: windowStart } } });
    const recent = await tx.loginAttempt.count({ where: { key: key } });
    if (recent >= maxAttempts) {
      return false;
    }

    await tx.loginAttempt.create({ data: { key: key } });
    return true;
  });

  if (!allowed) {
    throw new ApiError("RATE_LIMITED");
  }
}

export async function clearLoginAttempts(key: string) {
  await db.loginAttempt.deleteMany({ where: { key: key } });
}
