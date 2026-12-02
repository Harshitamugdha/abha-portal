import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SessionUser } from "@/contracts/shared";
import { listRecordsIWrote } from "./authored";

vi.mock("@/server/db", () => ({
  db: { healthRecord: { count: vi.fn(), findMany: vi.fn() } },
}));

vi.mock("@/server/auth/authorize", () => ({
  authorize: vi.fn(),
}));

import { authorize } from "@/server/auth/authorize";
import { db } from "@/server/db";

const kavya: SessionUser = {
  id: "user-kavya",
  role: "DOCTOR",
  name: "Dr Kavya Iyer",
  verified: true,
  institutionIds: ["inst-citygen"],
};

const visit = {
  id: "rec-1",
  patientId: "user-asha",
  institutionId: "inst-citygen",
  authorId: "user-kavya",
  type: "ENCOUNTER",
  title: "Visit",
  summary: null,
  occurredAt: new Date("2026-11-20T10:00:00Z"),
  fileId: null,
  createdAt: new Date("2026-11-20T10:00:00Z"),
  institution: { name: "City General Hospital" },
  author: { name: "Dr Kavya Iyer" },
  prescription: null,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listRecordsIWrote", () => {
  it("looks only for this patient's records written by this doctor", async () => {
    vi.mocked(db.healthRecord.count).mockResolvedValueOnce(0);
    vi.mocked(db.healthRecord.findMany).mockResolvedValueOnce([]);

    await listRecordsIWrote(kavya, "user-asha", { page: 2, pageSize: 20 });
    expect(db.healthRecord.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { patientId: "user-asha", authorId: "user-kavya" }, skip: 20, take: 20 }),
    );
  });

  it("asks authorize() for every record, so each view is in the patient's log", async () => {
    vi.mocked(db.healthRecord.count).mockResolvedValueOnce(2);
    vi.mocked(db.healthRecord.findMany).mockResolvedValueOnce([visit, { ...visit, id: "rec-2" }] as never);
    vi.mocked(authorize).mockResolvedValue({ allowed: true, reason: "AUTHOR" });

    const page = await listRecordsIWrote(kavya, "user-asha", { page: 1, pageSize: 20 });
    expect(page.items.length).toBe(2);
    expect(authorize).toHaveBeenCalledTimes(2);
    expect(authorize).toHaveBeenCalledWith(kavya, "record:read", expect.objectContaining({ kind: "record" }));
  });

  it("returns nothing when authorize() says no", async () => {
    vi.mocked(db.healthRecord.count).mockResolvedValueOnce(1);
    vi.mocked(db.healthRecord.findMany).mockResolvedValueOnce([visit] as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: false, code: "NOT_FOUND", reason: "WRONG_ROLE" });

    await expect(listRecordsIWrote(kavya, "user-asha", { page: 1, pageSize: 20 })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});
