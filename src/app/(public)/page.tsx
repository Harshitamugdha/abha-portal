import type { Metadata } from "next";
import Link from "next/link";
import { PublicNav } from "@/components/ui/public-nav";
import { LanguageProvider } from "@/i18n/language-provider";
import { T } from "@/i18n/t";
import { getLanguage } from "@/server/language";
import { ConsentExample } from "./consent-example";

export const metadata: Metadata = {
  title: "ABHA Health Portal",
  description: "See your health records from every participating hospital. Doctors see them only while you allow it.",
};

const ROLES = [
  {
    title: "Patients",
    text: "See your records from every participating hospital, answer consent requests, and check who looked.",
    href: "/login",
    link: "Log in with ABHA",
  },
  {
    title: "Doctors",
    text: "Find a patient by ABHA, ask for consent, and add visits, prescriptions and lab orders.",
    href: "/staff/login",
    link: "Doctor login",
  },
  {
    title: "Pharmacies",
    text: "Dispense one prescription with its 6-character share code, without seeing any other record.",
    href: "/staff/login",
    link: "Pharmacy login",
  },
  {
    title: "Labs",
    text: "See the test orders sent to your lab and upload the results.",
    href: "/staff/login",
    link: "Lab login",
  },
  {
    title: "Administrators",
    text: "Verify staff accounts, manage institutions, and review every access decision.",
    href: "/staff/login",
    link: "Admin login",
  },
];

const STEPS = [
  {
    title: "A doctor asks",
    text: "The doctor chooses which record types they need, why, and for how many days.",
  },
  {
    title: "You decide",
    text: "Approve, untick record types you don't want to share, or deny. Nothing is shared before you approve.",
  },
  {
    title: "Access ends",
    text: "It stops on its own when the days are up. You can revoke it earlier at any moment.",
  },
];

const FAQS = [
  {
    question: "What is an ABHA number?",
    answer:
      "A 14-digit health ID, for example 91-1000-0000-0001. You can also log in with your ABHA address, such as name@abdm. We send an OTP to the email or mobile number linked to it.",
  },
  {
    question: "Who can see my records?",
    answer:
      "You, a doctor while you have approved their request, and the doctor who wrote a record. A doctor you approve sees only the record types and days you allowed.",
  },
  {
    question: "How do I stop a doctor seeing my records?",
    answer:
      "Open Consents and choose Revoke access. The doctor's next attempt shows “Consent required”. Records they wrote themselves stay visible to them.",
  },
  {
    question: "Can I see who looked at my records?",
    answer:
      "Yes. Who viewed my records lists every look, with the date, the person and the consent used. Refused attempts are listed too.",
  },
  {
    question: "What does a pharmacy see?",
    answer:
      "With the share code on your prescription, a pharmacy sees that one prescription: the medicines, the doctor and your name. Nothing else.",
  },
];

export default async function HomePage() {
  const language = await getLanguage();

  return (
    <LanguageProvider language={language}>
      <PublicNav />
      <main className="landing">
        <section className="band">
          <div className="container hero">
            <div>
              <h1>
                <T>Your health records from every hospital, in one place</T>
              </h1>
              <p className="hero-subtitle">
                <T>Shared only with your consent</T>
              </p>
              <p className="hero-sub">
                <T>
                  Log in with your ABHA number to see your records, approve or revoke doctors&apos; access, and see who
                  looked.
                </T>
              </p>
              <Link className="btn btn-accent btn-large" href="/login">
                <T>Log in with ABHA</T>
              </Link>
              <p className="hero-links">
                <T>Work at a hospital, lab or pharmacy?</T>{" "}
                <Link className="accent-link" href="/staff/login">
                  <T>Staff login</T>
                </Link>
                <span className="link-divider" aria-hidden="true">
                  |
                </span>
                <Link className="accent-link" href="/staff/register">
                  <T>Register as staff</T>
                </Link>
                <span className="link-divider" aria-hidden="true">
                  |
                </span>
                <Link className="accent-link" href="/institutions">
                  <T>Participating institutions</T>
                </Link>
              </p>
            </div>
            <ConsentExample />
          </div>
        </section>

        <section id="roles" className="section">
          <div className="container">
            <h2 className="section-title">
              <T>Who uses the portal</T>
            </h2>
            <div className="tiles">
              {ROLES.map((role) => (
                <Link key={role.title} href={role.href} className="tile">
                  <span className="tile-title">
                    <T>{role.title}</T>
                  </span>
                  <span className="muted">
                    <T>{role.text}</T>
                  </span>
                  <span className="accent-link tile-status row">
                    <T>{role.link}</T>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="band-navy section">
          <div className="container">
            <h2 className="section-title">
              <T>How consent works</T>
            </h2>
            <p className="section-intro">
              <T>
                No doctor sees your records until you say yes. Every consent has a purpose, a list of record types and
                an end date.
              </T>
            </p>
            <ol className="step-cards">
              {STEPS.map((step) => (
                <li key={step.title} className="step-card">
                  <h3>
                    <T>{step.title}</T>
                  </h3>
                  <p>
                    <T>{step.text}</T>
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" className="section">
          <div className="container faq-layout">
            <div>
              <p className="faq-kicker">
                <T>Help</T>
              </p>
              <h2 className="section-title">
                <T>Frequently asked questions</T>
              </h2>
              <p className="muted">
                <T>Everything you need to know about your records and consent.</T>
              </p>
            </div>
            <div className="faq-list">
              {FAQS.map((faq) => (
                <details key={faq.question}>
                  <summary>
                    <T>{faq.question}</T>
                  </summary>
                  <p>
                    <T>{faq.answer}</T>
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
    </LanguageProvider>
  );
}
