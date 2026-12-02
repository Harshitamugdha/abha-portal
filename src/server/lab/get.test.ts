import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SessionUser } from "@/contracts/shared";
import { getLabOrder } from "./get";

vi.mock("@/server/db", () => ({
  db: { labOrder: { findUnique: vi.fn() } },
}));

vi.mock("@/server/auth/authorize", () => ({
  authorize: vi.fn(),
}));

import { authorize } from "@/server/auth/authorize";
import { db } from "@/server/db";

const labUser: SessionUser = {
  id: "user-lab",
  role: "LAB",
  name: "Precision staff",
  verified: true,
  institutionIds: ["inst-precision"],
};

const orderRow = {
  id: "order-1",
  patientId: "user-asha",
  orderedById: "user-arjun",
  labInstitutionId: "inst-precision",
  tests: ["HbA1c"],
  status: "PENDING",
  resultRecordId: null,
  createdAt: new Date("2026-11-20T10:00:00Z"),
  patient: { name: "Asha Verma" },
  orderedBy: { name: "Dr Arjun Rao" },
  labInstitution: { name: "Precision Diagnostics Lab" },
  resultRecord: null,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getLabOrder", () => {
  it("asks authorize() about this order, so the view is logged for the patient", async () => {
    vi.mocked(db.labOrder.findUnique).mockResolvedValueOnce(orderRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: true, reason: "ROLE" });

    await getLabOrder(labUser, "order-1");
    expect(authorize).toHaveBeenCalledTimes(1);
    expect(authorize).toHaveBeenCalledWith(labUser, "labOrder:list:lab", { kind: "labOrder", order: orderRow });
  });

  it("another lab's order gives NOT_FOUND", async () => {
    vi.mocked(db.labOrder.findUnique).mockResolvedValueOnce(orderRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: false, code: "NOT_FOUND", reason: "NOT_OWNER" });

    await expect(getLabOrder(labUser, "order-1")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("an unknown order gives NOT_FOUND", async () => {
    vi.mocked(db.labOrder.findUnique).mockResolvedValueOnce(null);

    await expect(getLabOrder(labUser, "nope")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("gives the file link only to the person who uploaded the result", async () => {
    const resultRecord = {
      authorId: "user-lab",
      title: "Lab report: HbA1c",
      summary: "Normal",
      occurredAt: new Date("2026-11-21T10:00:00Z"),
      fileId: "file-1",
    };
    vi.mocked(db.labOrder.findUnique).mockResolvedValue({ ...orderRow, status: "COMPLETED", resultRecord } as never);
    vi.mocked(authorize).mockResolvedValue({ allowed: true, reason: "ROLE" });

    const mine = await getLabOrder(labUser, "order-1");
    const colleague = await getLabOrder({ ...labUser, id: "user-lab-2" }, "order-1");

    expect(mine.result?.fileId).toBe("file-1");
    expect(colleague.result?.fileId).toBeNull();
    expect(colleague.result?.summary).toBe("Normal");
  });

  it("returns only the listed fields, never the patient id", async () => {
    vi.mocked(db.labOrder.findUnique).mockResolvedValueOnce(orderRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: true, reason: "ROLE" });

    const order = await getLabOrder(labUser, "order-1");
    expect(order).toEqual({
      id: "order-1",
      patientName: "Asha Verma",
      orderedByName: "Dr Arjun Rao",
      labInstitutionName: "Precision Diagnostics Lab",
      tests: ["HbA1c"],
      status: "PENDING",
      createdAt: "2026-11-20T10:00:00.000Z",
      result: null,
    });
  });
});
