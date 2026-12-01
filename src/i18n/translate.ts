import { formatIST } from "@/contracts/format";
import { HINDI } from "./hindi";
import type { Language } from "./language";

export type Values = Record<string, string | number>;

export function translate(language: Language, text: string, values: Values = {}) {
  let result = text;
  if (language === "hi" && HINDI[text]) {
    result = HINDI[text];
  }
  for (const name of Object.keys(values)) {
    result = result.split("{" + name + "}").join(String(values[name]));
  }
  return result;
}

export function translateDate(language: Language, value: string) {
  const parts = formatIST(value).split(" ");
  if (parts.length > 1) {
    parts[1] = translate(language, parts[1]);
  }
  return parts.join(" ");
}
