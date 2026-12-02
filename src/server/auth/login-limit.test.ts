import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearLoginAttempts, takeLoginAttempt, takeSignupAttempt } from "./login-limit";

vi.mock("@/server/db", () => ({
  db: {
    loginAttempt: { deleteMany: vi.fn(), count: vi.fn(), create: vi.fn() },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/server/lock", () => ({
  lockUntilCommit: vi.fn(),
}));

import { db } from "@/server/db";
import { lockUntilCommit } from "@/server/lock";

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(db.$transaction).mockImplementation(async (work: unknown) => {
    return (work as (tx: unknown) => Promise<unknown>)(db);
  });
});

describe("takeLoginAttempt", () => {
  it("allows the 5th try and saves it", async () => {
    vi.mocked(db.loginAttempt.count).mockResolvedValueOnce(4);

    await takeLoginAttempt("staff:a@b.test");
    expect(db.loginAttempt.create).toHaveBeenCalledWith({ data: { key: "staff:a@b.test" } });
  });

  it("refuses the 6th try with RATE_LIMITED and saves nothing", async () => {
    vi.mocked(db.loginAttempt.count).mockResolvedValueOnce(5);

    await expect(takeLoginAttempt("staff:a@b.test")).rejects.toMatchObject({ code: "RATE_LIMITED" });
    expect(db.loginAttempt.create).not.toHaveBeenCalled();
  });

  it("takes the lock before counting", async () => {
    vi.mocked(db.loginAttempt.count).mockResolvedValueOnce(0);

    await takeLoginAttempt("staff:a@b.test");
    const lockOrder = vi.mocked(lockUntilCommit).mock.invocationCallOrder[0];
    const countOrder = vi.mocked(db.loginAttempt.count).mock.invocationCallOrder[0];
    expect(lockOrder).toBeLessThan(countOrder);
  });

  it("forgets tries older than 10 minutes", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
    vi.mocked(db.loginAttempt.count).mockResolvedValueOnce(0);

    await takeLoginAttempt("staff:a@b.test");
    expect(db.loginAttempt.deleteMany).toHaveBeenCalledWith({
      where: { key: "staff:a@b.test", createdAt: { lt: new Date("2026-12-01T09:50:00Z") } },
    });
    vi.useRealTimers();
  });
});

describe("clearLoginAttempts", () => {
  it("deletes every try for that key", async () => {
    await clearLoginAttempts("abha:91100000000001");
    expect(db.loginAttempt.deleteMany).toHaveBeenCalledWith({ where: { key: "abha:91100000000001" } });
  });
});

describe("takeSignupAttempt", () => {
  it("allows the 10th sign-up from one IP and refuses the 11th", async () => {
    vi.mocked(db.loginAttempt.count).mockResolvedValueOnce(9);
    await takeSignupAttempt("1.2.3.4");
    expect(db.loginAttempt.create).toHaveBeenCalledWith({ data: { key: "signup:1.2.3.4" } });

    vi.mocked(db.loginAttempt.count).mockResolvedValueOnce(10);
    await expect(takeSignupAttempt("1.2.3.4")).rejects.toMatchObject({ code: "RATE_LIMITED" });
  });
});
