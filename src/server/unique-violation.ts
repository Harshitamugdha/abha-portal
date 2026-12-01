export function isUniqueViolation(error: unknown) {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  if (!("code" in error)) {
    return false;
  }
  return error.code === "P2002";
}
