export type NextPage = "" | "abha-address";

export function pageAfterLogin(next: NextPage) {
  if (next === "abha-address") {
    return "/abha-address";
  }
  return "/patient";
}

export function readNextPage(value: string | string[] | undefined): NextPage {
  if (value === "abha-address") {
    return "abha-address";
  }
  return "";
}
