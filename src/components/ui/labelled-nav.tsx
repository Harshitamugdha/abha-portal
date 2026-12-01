"use client";

import type { ReactNode } from "react";
import { useT } from "@/i18n/language-provider";

type LabelledNavProps = {
  label: string;
  className: string;
  children: ReactNode;
};

export function LabelledNav({ label, className, children }: LabelledNavProps) {
  const t = useT();

  return (
    <nav aria-label={t(label)} className={className}>
      {children}
    </nav>
  );
}
