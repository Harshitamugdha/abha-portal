import { Prisma } from "@/generated/prisma/client";

const POSTGRES_BAD_BYTE = "22021";

export function isBadText(error: unknown) {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return false;
  }
  const details = JSON.stringify(error.meta);
  return details.includes('"' + POSTGRES_BAD_BYTE + '"');
}
