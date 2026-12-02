"use server";

import { z } from "zod";
import { PatientRegisterRequest, type MyAbhaDTO } from "@/contracts/auth";
import type { ActionResult } from "@/contracts/shared";
import { createPatientAccount } from "@/server/auth/abha/register";
import { takeSignupAttempt } from "@/server/auth/login-limit";
import { clientIp } from "@/server/client-ip";
import { actionError, handleActionError } from "@/server/http";

export async function registerPatient(input: unknown): Promise<ActionResult<MyAbhaDTO>> {
  try {
    const parsed = PatientRegisterRequest.safeParse(input);
    if (!parsed.success) {
      return actionError("VALIDATION_FAILED", "Check your details and try again.", z.flattenError(parsed.error));
    }
    await takeSignupAttempt(await clientIp());
    const profile = await createPatientAccount(parsed.data);
    return { ok: true, data: profile };
  } catch (error) {
    return handleActionError(error);
  }
}
