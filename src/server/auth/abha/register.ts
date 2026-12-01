import "server-only";
import { randomInt } from "crypto";
import bcrypt from "bcryptjs";
import type { MyAbhaDTO, PatientRegisterRequest } from "@/contracts/auth";
import { db } from "@/server/db";
import { ApiError } from "@/server/http";
import { isUniqueViolation } from "@/server/unique-violation";

const MAX_TRIES = 5;
const LONGEST_NAME = 14;
const SHORTEST_NAME = 4;

function randomDigits(count: number) {
  let digits = "";
  for (let i = 0; i < count; i++) {
    digits = digits + randomInt(0, 10);
  }
  return digits;
}

export function makeAbhaAddress(fullName: string) {
  const words = fullName.toLowerCase().match(/[a-z]+/g) || [];
  let name = words.join(".").slice(0, LONGEST_NAME);
  if (name.endsWith(".")) {
    name = name.slice(0, -1);
  }
  if (name.length < SHORTEST_NAME) {
    name = "patient";
  }
  return name + randomDigits(4) + "@abdm";
}

export async function createPatientAccount(input: PatientRegisterRequest): Promise<MyAbhaDTO> {
  const passwordHash = await bcrypt.hash(input.password, 10);

  for (let tries = 0; tries < MAX_TRIES; tries++) {
    const abhaNumber = "911000" + randomDigits(8);
    const abhaAddress = makeAbhaAddress(input.fullName);

    try {
      await db.user.create({
        data: {
          role: "PATIENT",
          name: input.fullName,
          passwordHash: passwordHash,
          verified: true,
          abha: {
            create: {
              abhaNumber: abhaNumber,
              abhaAddress: abhaAddress,
              email: input.email,
              mobileLast4: input.mobile.slice(6),
              dob: new Date(input.dob),
              gender: input.gender,
            },
          },
        },
      });
      return { abhaNumber: abhaNumber, abhaAddress: abhaAddress };
    } catch (error) {
      if (!isUniqueViolation(error)) {
        throw error;
      }
    }
  }

  throw new ApiError("CONFLICT", "We could not create your ABHA address. Please try again.");
}
