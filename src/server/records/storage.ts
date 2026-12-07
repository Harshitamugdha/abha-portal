import "server-only";
import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { db } from "@/server/db";
import { ApiError } from "@/server/http";

export type AllowedMimeType = "application/pdf" | "image/png" | "image/jpeg";

export const MAX_FILE_SIZE = 5 * 1024 * 1024;

export function detectMime(bytes: Uint8Array | Buffer): AllowedMimeType | null {
  if (!bytes || bytes.length < 3) {
    return null;
  }

  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return "application/pdf";
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }

  return null;
}

function extensionFor(mime: string) {
  if (mime === "application/pdf") {
    return "pdf";
  }
  if (mime === "image/png") {
    return "png";
  }
  return "jpg";
}

export async function put(buffer: Buffer | Uint8Array, mime: string): Promise<string> {
  const key = randomUUID() + "." + extensionFor(mime);
  await db.storedFile.create({
    data: { key: key, data: new Uint8Array(buffer) },
  });
  return key;
}

export async function stream(key: string): Promise<Readable> {
  const row = await db.storedFile.findUnique({ where: { key: key } });
  if (!row) {
    throw new ApiError("NOT_FOUND", "File not found in storage");
  }
  return Readable.from([Buffer.from(row.data)]);
}

export async function remove(key: string): Promise<void> {
  await db.storedFile.deleteMany({ where: { key: key } });
}
