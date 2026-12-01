export type Language = "en" | "hi";

export const LANGUAGE_COOKIE = "lang";

const STAFF_AREAS = ["/doctor", "/lab", "/pharmacy", "/admin"];

export function toLanguage(value: string | undefined): Language {
  if (value === "hi") {
    return "hi";
  }
  return "en";
}

export function isStaffArea(pathname: string) {
  for (const area of STAFF_AREAS) {
    if (pathname === area || pathname.startsWith(area + "/")) {
      return true;
    }
  }
  return false;
}
