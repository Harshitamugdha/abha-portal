"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isStaffArea, type Language } from "./language";
import { readLanguage, subscribeToLanguage } from "./language-store";
import { translate, type Values } from "./translate";

const FirstLanguage = createContext<Language>("en");

type LanguageProviderProps = {
  language: Language;
  children: ReactNode;
};

export function LanguageProvider({ language, children }: LanguageProviderProps) {
  return <FirstLanguage.Provider value={language}>{children}</FirstLanguage.Provider>;
}

export function useLanguage(): Language {
  const pathname = usePathname();
  const firstLanguage = useContext(FirstLanguage);
  const language = useSyncExternalStore(subscribeToLanguage, readLanguage, () => firstLanguage);

  if (isStaffArea(pathname)) {
    return "en";
  }
  return language;
}

export function useT() {
  const language = useLanguage();
  return (text: string, values?: Values) => translate(language, text, values);
}
