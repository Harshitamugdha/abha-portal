import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SessionUser } from "@/contracts/shared";
import { dispensePrescription, lookupPrescription } from "./pharmacy";

vi.mock("@/server/db", () => ({
  db: {
    prescription: {
      findUnique: vi.fn(),
      updateMany: vi.fn(),
    },
  },
}));

vi.mock("@/server/auth/authorize", () => ({
  authorize: vi.fn(),
}));

import { authorize } from "@/server/auth/authorize";
import { db } from "@/server/db";

describe("pharmacy server functions", () => {
  const pharmacyUser: SessionUser = {
    id: "user-counter",
    role: "PHARMACY",
    name: "Green Cross Counter",
    verified: true,
    institutionIds: ["inst-greencross"],
  };

  const doctorUser: SessionUser = {
    id: "user-kavya",
    role: "DOCTOR",
    name: "Dr Kavya Iyer",
    verified: true,
    institutionIds: ["inst-citygen"],
  };

  const mockPrescriptionRow = {
    recordId: "rec-asha-rx",
    shareCode: "ASHA7K",
    items: [
      { drug: "Amlodipine 5 mg", dose: "1 tablet", frequency: "Once a day", durationDays: 30 },
    ],
    dispensedAt: null,
    dispensedBy: null,
    expiresAt: new Date(Date.now() + 86400000 * 10),
    record: {
      patientId: "user-asha",
      occurredAt: new Date("2026-10-21T09:30:00Z"),
      patient: { id: "user-asha", name: "Asha Sharma" },
      author: { name: "Dr Kavya Iyer" },
      institution: { name: "City General Hospital" },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("looks up prescription ASHA7K successfully", async () => {
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(mockPrescriptionRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: true, reason: "ROLE" });

    const rx = await lookupPrescription(pharmacyUser, "ASHA7K");
    expect(rx.recordId).toBe("rec-asha-rx");
    expect(rx.patientName).toBe("Asha Sharma");
    expect(rx.items.length).toBe(1);
    expect(rx.issuedBy).toContain("Dr Kavya Iyer");
    expect(rx.dispensedAt).toBeNull();
  });

  it("throws NOT_FOUND for unknown share code", async () => {
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(null);

    await expect(lookupPrescription(pharmacyUser, "ZZZZZZ")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("throws NOT_FOUND for expired prescription and still audits it (TRAPS §11)", async () => {
    const expiredRow = {
      ...mockPrescriptionRow,
      expiresAt: new Date(Date.now() - 10000),
    };
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(expiredRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: true, reason: "ROLE" });

    await expect(lookupPrescription(pharmacyUser, "ASHA7K")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    expect(authorize).toHaveBeenCalledTimes(1);
  });

  it("refuses lookup from unauthorized user with deny code and writes audit", async () => {
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(mockPrescriptionRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: false, code: "NOT_FOUND", reason: "WRONG_ROLE" });

    await expect(lookupPrescription(doctorUser, "ASHA7K")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    expect(authorize).toHaveBeenCalledWith(doctorUser, "prescription:lookup", expect.anything());
  });

  it("dispenses prescription atomically and stores the pharmacist's user id", async () => {
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(mockPrescriptionRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: true, reason: "ROLE" });
    vi.mocked(db.prescription.updateMany).mockResolvedValueOnce({ count: 1 });

    const dispensed = await dispensePrescription(pharmacyUser, "rec-asha-rx", "ASHA7K");
    expect(dispensed.dispensedAt).not.toBeNull();
    expect(db.prescription.updateMany).toHaveBeenCalledWith({
      where: { recordId: "rec-asha-rx", dispensedAt: null },
      data: {
        dispensedAt: expect.any(Date),
        dispensedBy: "user-counter",
      },
    });
  });

  it("never asks the database about a code that can't be a share code", async () => {
    for (const code of ["", "ABC", "A".repeat(500), "ABC\u0000DE", "ABCDE0"]) {
      await expect(lookupPrescription(pharmacyUser, code)).rejects.toMatchObject({ code: "NOT_FOUND" });
    }
    expect(db.prescription.findUnique).not.toHaveBeenCalled();
  });

  it("says when it was dispensed in IST, not raw UTC", async () => {
    const dispensed = { ...mockPrescriptionRow, dispensedAt: new Date("2026-11-20T10:00:00Z") };
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(dispensed as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: true, reason: "ROLE" });

    await expect(dispensePrescription(pharmacyUser, "rec-asha-rx", "ASHA7K")).rejects.toMatchObject({
      message: "Already dispensed on 20 Nov 2026, 3:30 PM.",
    });
  });

  it("refuses a wrong share code with NOT_FOUND, before authorize() and before any change", async () => {
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(mockPrescriptionRow as never);

    await expect(dispensePrescription(pharmacyUser, "rec-asha-rx", "WRONG2")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    expect(authorize).not.toHaveBeenCalled();
    expect(db.prescription.updateMany).not.toHaveBeenCalled();
  });

  it("rejects double dispense with CONFLICT", async () => {
    const alreadyDispensedRow = {
      ...mockPrescriptionRow,
      dispensedAt: new Date("2026-11-20T10:00:00Z"),
    };
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(alreadyDispensedRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: true, reason: "ROLE" });

    await expect(dispensePrescription(pharmacyUser, "rec-asha-rx", "ASHA7K")).rejects.toMatchObject({
      code: "CONFLICT",
    });
  });

  it("a refused dispense is audited as a lookup, so the patient's log never says dispensed twice", async () => {
    const alreadyDispensedRow = {
      ...mockPrescriptionRow,
      dispensedAt: new Date("2026-11-20T10:00:00Z"),
    };
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(alreadyDispensedRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: true, reason: "ROLE" });

    await expect(dispensePrescription(pharmacyUser, "rec-asha-rx", "ASHA7K")).rejects.toMatchObject({ code: "CONFLICT" });
    expect(authorize).toHaveBeenCalledTimes(1);
    expect(authorize).toHaveBeenCalledWith(pharmacyUser, "prescription:lookup", expect.anything());
  });

  it("an expired prescription is audited as a lookup and gives CONFLICT", async () => {
    const expiredRow = { ...mockPrescriptionRow, expiresAt: new Date(Date.now() - 10000) };
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(expiredRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: true, reason: "ROLE" });

    await expect(dispensePrescription(pharmacyUser, "rec-asha-rx", "ASHA7K")).rejects.toMatchObject({ code: "CONFLICT" });
    expect(authorize).toHaveBeenCalledWith(pharmacyUser, "prescription:lookup", expect.anything());
  });

  it("rejects the second of two dispenses at the same moment with CONFLICT", async () => {
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(mockPrescriptionRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: true, reason: "ROLE" });
    vi.mocked(db.prescription.updateMany).mockResolvedValueOnce({ count: 0 });

    await expect(dispensePrescription(pharmacyUser, "rec-asha-rx", "ASHA7K")).rejects.toMatchObject({
      code: "CONFLICT",
    });
  });

  it("gives a non-pharmacy user NOT_FOUND, not the dispense time (D10)", async () => {
    const alreadyDispensedRow = {
      ...mockPrescriptionRow,
      dispensedAt: new Date("2026-11-20T10:00:00Z"),
    };
    vi.mocked(db.prescription.findUnique).mockResolvedValueOnce(alreadyDispensedRow as never);
    vi.mocked(authorize).mockResolvedValueOnce({ allowed: false, code: "NOT_FOUND", reason: "WRONG_ROLE" });

    await expect(dispensePrescription(doctorUser, "rec-asha-rx", "ASHA7K")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    expect(authorize).toHaveBeenCalledTimes(1);
    expect(db.prescription.updateMany).not.toHaveBeenCalled();
  });

});
