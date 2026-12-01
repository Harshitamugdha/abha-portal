"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AbhaAddressCreate, type MyAbhaDTO } from "@/contracts/auth";
import type { ActionResult } from "@/contracts/shared";
import { setMyAbhaAddress } from "@/server/auth/abha/address";
import { requireSession } from "@/server/auth/session";
import { actionError, handleActionError } from "@/server/http";

export async function createAbhaAddress(input: unknown): Promise<ActionResult<MyAbhaDTO>> {
  try {
    const user = await requireSession();
    const parsed = AbhaAddressCreate.safeParse(input);
    if (!parsed.success) {
      return actionError("VALIDATION_FAILED", "Check the rules for an ABHA address.", z.flattenError(parsed.error));
    }
    const profile = await setMyAbhaAddress(user, parsed.data.name);
    revalidatePath("/abha-address");
    return { ok: true, data: profile };
  } catch (error) {
    return handleActionError(error);
  }
}
