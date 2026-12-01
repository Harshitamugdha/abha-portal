import "server-only";
import { db } from "@/server/db";
import { lockUntilCommit } from "@/server/lock";
import type { OtpStore, OtpTxn } from "./types";

export const dbOtpStore: OtpStore = {
  async createIfAllowed(txn: OtpTxn, since: Date, maxRequests: number) {
    return db.$transaction(async (tx) => {
      await lockUntilCommit(tx, "otp:" + txn.rateKey);

      const recent = await tx.otpTransaction.count({
        where: { rateKey: txn.rateKey, createdAt: { gte: since } },
      });
      if (recent >= maxRequests) {
        return false;
      }

      await tx.otpTransaction.create({ data: txn });
      return true;
    });
  },

  async find(id: string) {
    return db.otpTransaction.findUnique({ where: { id: id } });
  },

  async takeAttempt(id: string, maxAttempts: number) {
    const result = await db.otpTransaction.updateMany({
      where: { id: id, usedAt: null, wrongAttempts: { lt: maxAttempts } },
      data: { wrongAttempts: { increment: 1 } },
    });
    return result.count === 1;
  },

  async markUsed(id: string, at: Date) {
    const result = await db.otpTransaction.updateMany({
      where: { id: id, usedAt: null },
      data: { usedAt: at },
    });
    return result.count === 1;
  },
};
