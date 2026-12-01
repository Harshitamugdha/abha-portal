import "server-only";
import type { SessionUser } from "@/contracts/shared";
import { authorize } from "@/server/auth/authorize";
import { db } from "@/server/db";
import { ApiError } from "@/server/http";

export async function deleteDocumentRecord(user: SessionUser, recordId: string) {
  const record = await db.healthRecord.findUnique({
    where: { id: recordId },
    select: {
      id: true,
      patientId: true,
      type: true,
      authorId: true,
      institutionId: true,
      file: { select: { id: true, key: true } },
    },
  });
  if (!record) {
    throw new ApiError("NOT_FOUND");
  }

  const decision = await authorize(user, "record:delete:self", {
    kind: "record",
    record: {
      id: record.id,
      patientId: record.patientId,
      type: record.type,
      authorId: record.authorId,
      institutionId: record.institutionId,
    },
  });
  if (!decision.allowed) {
    throw new ApiError(decision.code);
  }

  const file = record.file;

  await db.$transaction(async (tx) => {
    const deleted = await tx.healthRecord.deleteMany({ where: { id: record.id } });
    if (deleted.count === 0) {
      throw new ApiError("NOT_FOUND");
    }
    if (file) {
      await tx.fileObject.delete({ where: { id: file.id } });
      await tx.storedFile.deleteMany({ where: { key: file.key } });
    }
  });
}
