"use server";

import { z } from "zod";
import type { ActionResult } from "@/contracts/shared";
import { deletePatientAccount } from "@/server/auth/delete-account";
import { clearSessionCookie, requireSession } from "@/server/auth/session";
import { actionError, handleActionError } from "@/server/http";

const AccountDelete = z.object({
  confirm: z.literal("DELETE"),
});

export async function deleteAccount(input: unknown): Promise<ActionResult<null>> {
  try {
    const user = await requireSession();
    const parsed = AccountDelete.safeParse(input);
    if (!parsed.success) {
      return actionError("VALIDATION_FAILED", "Type DELETE to confirm.");
    }

    await deletePatientAccount(user);
    await clearSessionCookie();
    return { ok: true, data: null };
  } catch (error) {
    return handleActionError(error);
  }
}
