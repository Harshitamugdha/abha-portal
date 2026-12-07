import "server-only";
import type { SessionUser } from "@/contracts/shared";
import { writeAudit } from "@/server/audit/write";
import { db } from "@/server/db";
import { ApiError } from "@/server/http";

export async function deletePatientAccount(user: SessionUser) {
  if (user.role !== "PATIENT") {
    throw new ApiError("FORBIDDEN");
  }

  await db.$transaction(async (tx) => {
    const records = await tx.healthRecord.findMany({
      where: { patientId: user.id },
      select: { file: { select: { id: true, key: true } } },
    });

    const fileIds: string[] = [];
    const fileKeys: string[] = [];
    for (const record of records) {
      if (record.file) {
        fileIds.push(record.file.id);
        fileKeys.push(record.file.key);
      }
    }

    await tx.consentGrant.deleteMany({ where: { patientId: user.id } });
    await tx.labOrder.deleteMany({ where: { patientId: user.id } });
    await tx.healthRecord.deleteMany({ where: { patientId: user.id } });
    await tx.fileObject.deleteMany({ where: { id: { in: fileIds } } });
    await tx.storedFile.deleteMany({ where: { key: { in: fileKeys } } });

    const deleted = await tx.user.deleteMany({ where: { id: user.id } });
    if (deleted.count === 0) {
      throw new ApiError("NOT_FOUND");
    }
  });

  await writeAudit({
    actorId: user.id,
    actorRole: user.role,
    action: "account:delete",
    resourceType: "user",
    resourceId: user.id,
    patientId: user.id,
    consentId: null,
    outcome: "ALLOWED",
    reason: "Patient deleted their own account",
  });
}
