import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { PageHead } from "@/components/ui/page-head";
import { PublicNav } from "@/components/ui/public-nav";
import { LanguageProvider } from "@/i18n/language-provider";
import { T } from "@/i18n/t";
import { getSession } from "@/server/auth/session";
import { getLanguage } from "@/server/language";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = {
  title: "Create your ABHA address | ABHA Health Portal",
};

export default async function AbhaAddressPage() {
  const language = await getLanguage();
  const user = await getSession();

  if (user && user.role === "PATIENT") {
    redirect("/patient");
  }

  return (
    <LanguageProvider language={language}>
      <PublicNav />
      <main className="landing">
        <PageHead kicker="For patients" title="Create your ABHA address" />
        <div className="container dashboard">
          <div className="equal-panels">
            <SignupForm />
            <aside className="help-panel">
              <Icon name="address" size={48} />
              <h2>
                <T>What is an ABHA address?</T>
              </h2>
              <ul>
                <li>
                  <T>A short name, like an email, that you use to log in.</T>
                </li>
                <li>
                  <T>Doctors in this portal can find you with it. They see your records only when you say yes.</T>
                </li>
                <li>
                  <T>It works in this portal only. You also get a 14-digit ABHA number here.</T>
                </li>
              </ul>
              <h2 className="tile-status">
                <T>Already have an ABHA number?</T>
              </h2>
              <Link className="btn btn-secondary" href="/login">
                <T>Log in with ABHA</T>
              </Link>
            </aside>
          </div>
        </div>
      </main>
    </LanguageProvider>
  );
}
