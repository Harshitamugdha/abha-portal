import type { OtpStore, OtpTxn } from "./types";

export class MemoryOtpStore implements OtpStore {
  rows = new Map<string, OtpTxn>();

  async createIfAllowed(txn: OtpTxn, since: Date, maxRequests: number) {
    let recent = 0;
    for (const row of this.rows.values()) {
      if (row.rateKey === txn.rateKey && row.createdAt >= since) {
        recent = recent + 1;
      }
    }
    if (recent >= maxRequests) {
      return false;
    }
    this.rows.set(txn.id, { ...txn });
    return true;
  }

  async find(id: string) {
    return this.rows.get(id) || null;
  }

  async takeAttempt(id: string, maxAttempts: number) {
    const row = this.rows.get(id);
    if (!row || row.usedAt || row.wrongAttempts >= maxAttempts) {
      return false;
    }
    row.wrongAttempts = row.wrongAttempts + 1;
    return true;
  }

  async markUsed(id: string, at: Date) {
    const row = this.rows.get(id);
    if (!row || row.usedAt) {
      return false;
    }
    row.usedAt = at;
    return true;
  }
}
