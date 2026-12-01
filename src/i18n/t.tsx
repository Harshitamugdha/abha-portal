"use client";

import { useEffect } from "react";
import { useLanguage } from "./language-provider";
import { translate, translateDate, type Values } from "./translate";

type TProps = {
  children: string;
  values?: Values;
};

export function T({ children, values }: TProps) {
  const language = useLanguage();
  return translate(language, children, values);
}

export function When({ value }: { value: string }) {
  const language = useLanguage();
  return translateDate(language, value);
}

export function HtmlLanguage() {
  const language = useLanguage();

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return null;
}
