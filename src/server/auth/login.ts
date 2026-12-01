import "server-only";
import bcrypt from "bcryptjs";
import { HOME_FOR_ROLE } from "@/contracts/auth";
import { parseAbhaInput, type AbhaInput } from "@/contracts/format";
import { db } from "@/server/db";
import { ApiError } from "@/server/http";
import { getAbhaProvider } from "./abha";
import { toSessionUser } from "./session";

const WRONG_ABHA_LOGIN = "ABHA or password is wrong. If you have no password, log in with OTP.";

export async function loginWithAbha(txnId: string, otp: string) {
  const result = await getAbhaProvider().verifyOtp(txnId, otp);

  const profile = await db.abhaProfile.findUnique({
    where: { abhaNumber: result.abhaNumber },
    include: { user: { include: { memberships: true } } },
  });
  if (!profile) {
    throw new ApiError("UNAUTHENTICATED");
  }

  return toSessionUser(profile.user);
}

async function findProfileWithUser(input: AbhaInput) {
  if (input.kind === "number") {
    return db.abhaProfile.findUnique({
      where: { abhaNumber: input.value },
      include: { user: { include: { memberships: true } } },
    });
  }
  return db.abhaProfile.findUnique({
    where: { abhaAddress: input.value },
    include: { user: { include: { memberships: true } } },
  });
}

export async function loginWithAbhaPassword(abha: string, password: string) {
  const input = parseAbhaInput(abha);
  if (!input) {
    throw new ApiError("VALIDATION_FAILED", "Enter a 14-digit ABHA number or an ABHA address like name@abdm.");
  }

  const profile = await findProfileWithUser(input);
  if (!profile || !profile.user.passwordHash) {
    throw new ApiError("UNAUTHENTICATED", WRONG_ABHA_LOGIN);
  }

  const passwordMatches = await bcrypt.compare(password, profile.user.passwordHash);
  if (!passwordMatches) {
    throw new ApiError("UNAUTHENTICATED", WRONG_ABHA_LOGIN);
  }

  return toSessionUser(profile.user);
}

export async function loginStaff(email: string, password: string) {
  const user = await db.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { memberships: true },
  });

  if (!user || !user.passwordHash || user.role === "PATIENT") {
    throw new ApiError("UNAUTHENTICATED", "Email or password is wrong.");
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new ApiError("UNAUTHENTICATED", "Email or password is wrong.");
  }

  if (!user.verified) {
    throw new ApiError("STAFF_UNVERIFIED");
  }

  const sessionUser = toSessionUser(user);
  return { user: sessionUser, redirectTo: HOME_FOR_ROLE[sessionUser.role] };
}
