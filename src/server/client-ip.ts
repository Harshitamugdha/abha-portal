import "server-only";
import { headers } from "next/headers";

export async function clientIp() {
  const list = await headers();
  const forwarded = list.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return "local";
}
