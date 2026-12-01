import Link from "next/link";
import { HtmlLanguage, T } from "@/i18n/t";

export function SiteHeader() {
  return (
    <>
      <HtmlLanguage />
      <a className="skip-link" href="#content">
        <T>Skip to main content</T>
      </a>
      <header className="site-header">
        <div className="container">
          <Link href="/" className="brand">
            <svg width="48" height="48" viewBox="0 0 40 40" aria-hidden="true">
              <rect width="40" height="40" rx="4" fill="#1e3a8a" />
              <rect x="16" y="8" width="8" height="24" fill="#ffffff" />
              <rect x="8" y="16" width="24" height="8" fill="#ffffff" />
            </svg>
            <span>
              <span className="brand-name"><T>ABHA Health Portal</T></span>
              <br />
              <span className="brand-tagline"><T>Your health records, shared only with your consent</T></span>
            </span>
          </Link>
        </div>
      </header>
    </>
  );
}
