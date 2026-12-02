"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { LabResultUpload } from "@/contracts/lab";
import type { RecordDTO } from "@/contracts/records";
import type { ActionResult } from "@/contracts/shared";
import { requireSession } from "@/server/auth/session";
import { actionError, handleActionError } from "@/server/http";
import { detectMime, MAX_FILE_SIZE } from "@/server/records/storage";
import { uploadLabResultRecord } from "@/server/lab/upload";

export async function uploadLabResult(
  prevStateOrFormData: unknown,
  formDataParam?: FormData,
): Promise<ActionResult<RecordDTO>> {
  try {
    const user = await requireSession();

    const formData =
      formDataParam instanceof FormData
        ? formDataParam
        : prevStateOrFormData instanceof FormData
          ? prevStateOrFormData
          : null;

    if (!formData) {
      return actionError("VALIDATION_FAILED", "Invalid form data submission: expected FormData.");
    }

    const rawOrderId = String(formData.get("orderId") || "").trim();
    const rawSummary = String(formData.get("summary") || "").trim();

    const parsed = LabResultUpload.safeParse({
      orderId: rawOrderId || undefined,
      summary: rawSummary,
    });

    if (!parsed.success || !parsed.data.orderId) {
      return actionError(
        "VALIDATION_FAILED",
        "Invalid lab result upload details.",
        parsed.success ? undefined : z.flattenError(parsed.error),
      );
    }

    const orderId = parsed.data.orderId;
    const summary = parsed.data.summary;

    const file = formData.get("file");
    if (!file || !(file instanceof Blob) || file.size === 0) {
      return actionError("VALIDATION_FAILED", "Please select a file to upload.");
    }

    if (file.size > MAX_FILE_SIZE) {
      return actionError("FILE_TOO_LARGE", "The file is larger than 5 MB.");
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (buffer.length > MAX_FILE_SIZE) {
      return actionError("FILE_TOO_LARGE", "The file is larger than 5 MB.");
    }

    const mimeType = detectMime(buffer);
    if (!mimeType) {
      return actionError("VALIDATION_FAILED", "Only PDF, PNG, or JPEG files are allowed.");
    }

    const record = await uploadLabResultRecord(user, {
      orderId,
      summary,
      buffer,
      mimeType,
    });

    revalidatePath("/lab");
    revalidatePath(`/lab/orders/${orderId}`);
    revalidatePath("/patient/records");
    revalidatePath("/patient");

    return { ok: true, data: record };
  } catch (error) {
    return handleActionError(error);
  }
}
