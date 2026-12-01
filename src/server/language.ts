import "server-only";
import { cookies } from "next/headers";
import { LANGUAGE_COOKIE, toLanguage, type Language } from "@/i18n/language";

export async function getLanguage(): Promise<Language> {
  const cookieStore = await cookies();
  return toLanguage(cookieStore.get(LANGUAGE_COOKIE)?.value);
}
