import { z } from "zod";
import { AbhaPasswordLoginRequest } from "@/contracts/auth";
import { loginWithAbhaPassword } from "@/server/auth/login";
import { setSessionCookie } from "@/server/auth/session";
import { apiError, handleRouteError, readJsonBody } from "@/server/http";

export async function POST(request: Request) {
  try {
    const body = await readJsonBody(request);
    const parsed = AbhaPasswordLoginRequest.safeParse(body);
    if (!parsed.success) {
      return apiError("VALIDATION_FAILED", undefined, z.flattenError(parsed.error));
    }

    const user = await loginWithAbhaPassword(parsed.data.abha, parsed.data.password);
    await setSessionCookie(user);
    return Response.json({ user: user });
  } catch (error) {
    return handleRouteError(error);
  }
}
