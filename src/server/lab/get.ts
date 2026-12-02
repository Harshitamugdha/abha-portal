import "server-only";
import { Id, type LabOrderStatus, type SessionUser } from "@/contracts/shared";
import { authorize } from "@/server/auth/authorize";
import { db } from "@/server/db";
import { ApiError } from "@/server/http";

export type LabOrderResult = {
  title: string;
  summary: string | null;
  occurredAt: string;
  fileId: string | null;
};

export type LabOrderDetail = {
  id: string;
  patientName: string;
  orderedByName: string;
  labInstitutionName: string;
  tests: string[];
  status: LabOrderStatus;
  createdAt: string;
  result: LabOrderResult | null;
};

export async function getLabOrder(user: SessionUser, orderId: string): Promise<LabOrderDetail> {
  if (!Id.safeParse(orderId).success) {
    throw new ApiError("NOT_FOUND");
  }

  const order = await db.labOrder.findUnique({
    where: { id: orderId },
    include: {
      patient: { select: { name: true } },
      orderedBy: { select: { name: true } },
      labInstitution: { select: { name: true } },
      resultRecord: { select: { authorId: true, title: true, summary: true, occurredAt: true, fileId: true } },
    },
  });
  if (!order) {
    throw new ApiError("NOT_FOUND");
  }

  const decision = await authorize(user, "labOrder:list:lab", { kind: "labOrder", order: order });
  if (!decision.allowed) {
    throw new ApiError(decision.code);
  }

  let result: LabOrderResult | null = null;
  if (order.resultRecord) {
    let fileId = null;
    if (order.resultRecord.authorId === user.id) {
      fileId = order.resultRecord.fileId;
    }
    result = {
      title: order.resultRecord.title,
      summary: order.resultRecord.summary,
      occurredAt: order.resultRecord.occurredAt.toISOString(),
      fileId: fileId,
    };
  }

  return {
    id: order.id,
    patientName: order.patient.name,
    orderedByName: order.orderedBy.name,
    labInstitutionName: order.labInstitution.name,
    tests: order.tests,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    result: result,
  };
}
