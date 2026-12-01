"use client";

import Image from "next/image";
import { useLanguage, useT } from "@/i18n/language-provider";

export function ConsentExample() {
  const language = useLanguage();
  const t = useT();

  let picture = "/landing/consent-request.png";
  if (language === "hi") {
    picture = "/landing/consent-request-hi.png";
  }

  return (
    <figure className="hero-figure">
      <Image
        src={picture}
        width={593}
        height={282}
        alt={t("A consent request: Dr Arjun Rao asks to see visits and lab reports for 14 days, with buttons to approve or deny.")}
        priority
      />
      <figcaption>{t("Example: a doctor's request, as you see it in Consents.")}</figcaption>
    </figure>
  );
}
