import "server-only";
import type { MyAbhaDTO } from "@/contracts/auth";
import type { SessionUser } from "@/contracts/shared";
import { authorize } from "@/server/auth/authorize";
import { db } from "@/server/db";
import { ApiError } from "@/server/http";
import { isUniqueViolation } from "@/server/unique-violation";

const TAKEN = "That ABHA address is already taken. Try another one.";

async function requireOwnProfile(user: SessionUser) {
  const decision = await authorize(user, "profile:manage:self", { kind: "patient", patientId: user.id });
  if (!decision.allowed) {
    throw new ApiError(decision.code);
  }

  const profile = await db.abhaProfile.findUnique({
    where: { userId: user.id },
    select: { abhaNumber: true, abhaAddress: true },
  });
  if (!profile) {
    throw new ApiError("NOT_FOUND");
  }
  return profile;
}

export async function getMyAbha(user: SessionUser): Promise<MyAbhaDTO> {
  const profile = await requireOwnProfile(user);
  return { abhaNumber: profile.abhaNumber, abhaAddress: profile.abhaAddress };
}

export async function setMyAbhaAddress(user: SessionUser, name: string): Promise<MyAbhaDTO> {
  const profile = await requireOwnProfile(user);
  const abhaAddress = name + "@abdm";

  if (abhaAddress === profile.abhaAddress) {
    throw new ApiError("CONFLICT", "This is already your ABHA address.");
  }

  try {
    await db.abhaProfile.update({
      where: { userId: user.id },
      data: { abhaAddress: abhaAddress },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ApiError("CONFLICT", TAKEN);
    }
    throw error;
  }

  return { abhaNumber: profile.abhaNumber, abhaAddress: abhaAddress };
}
