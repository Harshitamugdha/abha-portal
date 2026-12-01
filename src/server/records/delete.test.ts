import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SessionUser } from "@/contracts/shared";

const { tx } = vi.hoisted(() => ({
  tx: {
    healthRecord: { deleteMany: vi.fn() },
    fileObject: { delete: vi.fn() },
    storedFile: { deleteMany: vi.fn() },
  },
}));

vi.mock("@/server/db", () => ({
  db: {
    healthRecord: { findUnique: vi.fn() },
    $transaction: (work: (client: typeof tx) => Promise<void>) => work(tx),
  },
}));

vi.mock("@/server/auth/authorize", () => ({ authorize: vi.fn() }));

import { authorize } from "@/server/auth/authorize";
import { db } from "@/server/db";
import { deleteDocumentRecord } from "./delete";

const asha: SessionUser = {
  id: "user-asha",
  role: "PATIENT",
  name: "Asha Verma",
  verified: true,
  institutionIds: [],
  patientId: "user-asha",
};

const row = {
  id: "rec-1",
  patientId: "user-asha",
  type: "DOCUMENT",
  authorId: null,
  institutionId: "inst-sunrise",
  file: { id: "file-1", key: "abc.pdf" },
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(authorize).mockResolvedValue({ allowed: true, reason: "OWNER" });
  vi.mocked(db.healthRecord.findUnique).mockResolvedValue(row as never);
  tx.healthRecord.deleteMany.mockResolvedValue({ count: 1 });
});

describe("deleteDocumentRecord", () => {
  it("deletes the record, its file entry and the stored bytes", async () => {
    await deleteDocumentRecord(asha, "rec-1");

    expect(tx.healthRecord.deleteMany).toHaveBeenCalledWith({ where: { id: "rec-1" } });
    expect(tx.fileObject.delete).toHaveBeenCalledWith({ where: { id: "file-1" } });
    expect(tx.storedFile.deleteMany).toHaveBeenCalledWith({ where: { key: "abc.pdf" } });
  });

  it("works for a document that has no file", async () => {
    vi.mocked(db.healthRecord.findUnique).mockResolvedValue({ ...row, file: null } as never);
    await deleteDocumentRecord(asha, "rec-1");
    expect(tx.healthRecord.deleteMany).toHaveBeenCalled();
    expect(tx.fileObject.delete).not.toHaveBeenCalled();
  });

  it("deletes nothing when authorize refuses", async () => {
    vi.mocked(authorize).mockResolvedValue({ allowed: false, code: "FORBIDDEN", reason: "NOT_UPLOADER" });
    await expect(deleteDocumentRecord(asha, "rec-1")).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(tx.healthRecord.deleteMany).not.toHaveBeenCalled();
  });

  it("a record that doesn't exist, or was just deleted -> NOT_FOUND", async () => {
    vi.mocked(db.healthRecord.findUnique).mockResolvedValueOnce(null);
    await expect(deleteDocumentRecord(asha, "nope")).rejects.toMatchObject({ code: "NOT_FOUND" });

    tx.healthRecord.deleteMany.mockResolvedValue({ count: 0 });
    await expect(deleteDocumentRecord(asha, "rec-1")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
