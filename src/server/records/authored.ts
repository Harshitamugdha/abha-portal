import "server-only";
import type { RecordDTO } from "@/contracts/records";
import type { Page, PageQuery, SessionUser } from "@/contracts/shared";
import { authorize } from "@/server/auth/authorize";
import { db } from "@/server/db";
import { ApiError } from "@/server/http";
import { recordSelect, toRecordDTO } from "./list";

export async function listRecordsIWrote(
  user: SessionUser,
  patientId: string,
  query: PageQuery,
): Promise<Page<RecordDTO>> {
  const where = { patientId: patientId, authorId: user.id };

  const total = await db.healthRecord.count({ where: where });
  const rows = await db.healthRecord.findMany({
    where: where,
    select: recordSelect,
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
    skip: (query.page - 1) * query.pageSize,
    take: query.pageSize,
  });

  const items: RecordDTO[] = [];
  for (const row of rows) {
    const decision = await authorize(user, "record:read", {
      kind: "record",
      record: {
        id: row.id,
        patientId: row.patientId,
        type: row.type,
        authorId: row.authorId,
        institutionId: row.institutionId,
      },
    });
    if (!decision.allowed) {
      throw new ApiError(decision.code);
    }
    items.push(toRecordDTO(row));
  }

  return { items: items, page: query.page, pageSize: query.pageSize, total: total };
}
