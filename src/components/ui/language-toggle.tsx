"use client";

import { usePathname } from "next/navigation";
import { isStaffArea } from "@/i18n/language";
import { useLanguage } from "@/i18n/language-provider";
import { saveLanguage } from "@/i18n/language-store";

export function LanguageToggle() {
  const pathname = usePathname();
  const language = useLanguage();

  if (isStaffArea(pathname)) {
    return null;
  }

  if (language === "hi") {
    return (
      <button type="button" lang="en" className="btn btn-secondary btn-small" onClick={() => saveLanguage("en")}>
        English
      </button>
    );
  }
  return (
    <button type="button" lang="hi" className="btn btn-secondary btn-small" onClick={() => saveLanguage("hi")}>
      हिंदी
    </button>
  );
}
