"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/i18n/language-provider";

type NavLinksProps = {
  links: { href: string; label: string }[];
  label?: string;
  className?: string;
};

function isInside(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export function NavLinks({ links, label = "Main", className = "nav-links" }: NavLinksProps) {
  const pathname = usePathname();
  const t = useT();

  let currentHref = "";
  for (const link of links) {
    if (isInside(pathname, link.href) && link.href.length > currentHref.length) {
      currentHref = link.href;
    }
  }

  return (
    <nav aria-label={t(label)} className={className}>
      {links.map((link) => (
        <Link key={link.href} href={link.href} aria-current={link.href === currentHref ? "page" : undefined}>
          {t(link.label)}
        </Link>
      ))}
    </nav>
  );
}
