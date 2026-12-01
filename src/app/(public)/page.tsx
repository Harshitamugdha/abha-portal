import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";
import { PublicNav } from "@/components/ui/public-nav";
import { LanguageProvider } from "@/i18n/language-provider";
import { T } from "@/i18n/t";
import { getLanguage } from "@/server/language";
import { ConsentExample } from "./consent-example";

export const metadata: Metadata = {
  title: "ABHA Health Portal",
  description: "See your health records from every participating hospital. Doctors see them only while you allow it.",
};

type Benefit = {
  icon: IconName;
  title: string;
  text: string;
};

const BENEFITS: Benefit[] = [
  {
    icon: "records",
    title: "One timeline",
    text: "Visits, prescriptions and lab reports from every participating hospital, in date order.",
  },
  {
    icon: "consent",
    title: "Sharing you control",
    text: "Choose which record types a doctor sees and for how many days, and revoke it at any time.",
  },
  {
    icon: "eye",
    title: "See who looked",
    text: "Every look at your records is listed with the person and the time, even refused ones.",
  },
  {
    icon: "upload",
    title: "Add your old papers",
    text: "Upload past reports and discharge summaries so they sit with the rest of your records.",
  },
  {
    icon: "code",
    title: "Medicines with a code",
    text: "Show a pharmacy a 6-character code. It opens that one prescription and nothing else.",
  },
];

type Role = {
  icon: IconName;
  title: string;
  text: string;
};

const ROLES: Role[] = [
  {
    icon: "patient",
    title: "Patients",
    text: "See your records from every participating hospital, answer consent requests, and check who looked.",
  },
  {
    icon: "doctor",
    title: "Doctors",
    text: "Find a patient by ABHA, ask for consent, and add visits, prescriptions and lab orders.",
  },
  {
    icon: "pharmacy",
    title: "Pharmacies",
    text: "Dispense one prescription with its 6-character share code, without seeing any other record.",
  },
  {
    icon: "lab",
    title: "Labs",
    text: "See the test orders sent to your lab and upload the results.",
  },
  {
    icon: "admin",
    title: "Administrators",
    text: "Verify staff accounts, manage institutions, and review every access decision.",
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
              <div className="row">
                <Link className="btn btn-accent btn-large" href="/login">
                  <T>Log in with ABHA</T>
                </Link>
                <Link className="btn btn-secondary btn-large" href="/staff/login">
                  <T>Staff login</T>
                </Link>
              </div>
              <p className="tile-status">
                <Link className="accent-link icon-link" href="/abha-address">
                  <Icon name="address" size={20} />
                  <T>Create your ABHA address</T>
                </Link>
              </p>
            </div>
            <ConsentExample />
          </div>
        </section>

        <section id="benefits" className="band-navy section">
          <div className="container">
            <h2 className="section-title">
              <T>What can you do with your ABHA?</T>
            </h2>
            <ul className="benefits">
              {BENEFITS.map((benefit) => (
                <li key={benefit.title} className="benefit">
                  <Icon name={benefit.icon} size={64} />
                  <h3>
                    <T>{benefit.title}</T>
                  </h3>
                  <p>
                    <T>{benefit.text}</T>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="roles" className="section">
          <div className="container roles-layout">
            <Image className="roles-photo" src="/auth/staff.jpg" width={1280} height={1024} alt="" />
            <div>
              <h2 className="section-title">
                <T>Who uses the portal</T>
              </h2>
              <ul className="roles-list">
                {ROLES.map((role) => (
                  <li key={role.title}>
                    <Icon name={role.icon} />
                    <div>
                      <h3>
                        <T>{role.title}</T>
                      </h3>
                      <p className="muted">
                        <T>{role.text}</T>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link className="btn btn-secondary" href="/staff/register">
                <T>Register as staff</T>
              </Link>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="band section">
          <div className="container">
            <h2 className="section-title section-center">
              <T>How consent works</T>
            </h2>
            <p className="section-intro">
              <T>
                No doctor sees your records until you say yes. Every consent has a purpose, a list of record types and
                an end date.
              </T>
            </p>
            <ol className="step-line">
              {STEPS.map((step) => (
                <li key={step.title}>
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
