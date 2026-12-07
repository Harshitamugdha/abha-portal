import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { TopBar } from "@/components/ui/top-bar";
import type { ConsentDTO } from "@/contracts/consent";
import { listMyAccessLog } from "@/server/audit/queries";
import { getSession } from "@/server/auth/session";
import { listConsents } from "@/server/consent/engine";
import { listPatientRecords } from "@/server/records/list";
import { DeleteAccount } from "./delete-account";
import { PATIENT_LINKS } from "./patient-links";
import { T } from "@/i18n/t";

function splitByStatus(consents: ConsentDTO[]) {
  const waiting: ConsentDTO[] = [];
  let activeCount = 0;
  for (const consent of consents) {
    if (consent.displayStatus === "REQUESTED") {
      waiting.push(consent);
    }
    if (consent.displayStatus === "GRANTED") {
      activeCount = activeCount + 1;
    }
  }
  return { waiting: waiting, activeCount: activeCount };
}

type PatientHomeProps = {
  searchParams: Promise<{ delete?: string }>;
};

export default async function PatientHomePage(props: PatientHomeProps) {
  const user = await getSession();
  if (!user) {
    redirect("/login");
  }

  const searchParams = await props.searchParams;
  const openDelete = searchParams.delete === "1";

  const consents = await listConsents(user, { page: 1, pageSize: 50 });
  const accessLog = await listMyAccessLog(user, { page: 1, pageSize: 1 });
  const records = await listPatientRecords(user, { patientId: user.id, pageSize: 1 });
  const { waiting, activeCount } = splitByStatus(consents.items);

  return (
    <>
      <TopBar name={user.name} links={PATIENT_LINKS} />
      <main className="landing">
        <section className="band">
          <div className="container page-head">
            <p className="step-label"><T>Your account</T></p>
            <h1 className="auth-title"><T values={{ name: user.name }}>{"Welcome, {name}"}</T></h1>
          </div>
        </section>

        <div className="container dashboard">
          {waiting.length > 0 && (
            <section className="alert-panel" aria-labelledby="action-needed">
              <h2 id="action-needed"><T>Action needed</T></h2>
              <ul>
                {waiting.map((consent) => (
                  <li key={consent.id}>
                    <span>
                      <T values={{ doctor: consent.doctorName, institution: consent.institutionName }}>
                        {"{doctor} ({institution}) is asking to see your records."}
                      </T>
                    </span>
                    <Link className="accent-link" href="/patient/consents">
                      <T>Review request</T>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="at-a-glance">
            <h2 id="at-a-glance" className="section-title">
              <T>At a glance</T>
            </h2>
            <div className="stats">
              <Link href="/patient/records" className="stat">
                <span className="stat-number">{records.total}</span>
                <span className="stat-label"><T>Health records on file</T></span>
              </Link>
              <Link href="/patient/consents" className="stat">
                <span className="stat-number">{waiting.length}</span>
                <span className="stat-label"><T>Requests waiting for you</T></span>
              </Link>
              <Link href="/patient/consents" className="stat">
                <span className="stat-number">{activeCount}</span>
                <span className="stat-label"><T>Doctors who can see your records now</T></span>
              </Link>
              <Link href="/patient/access-log" className="stat">
                <span className="stat-number">{accessLog.total}</span>
                <span className="stat-label"><T>Times your records were checked</T></span>
              </Link>
            </div>
          </section>

          <section aria-labelledby="services">
            <h2 id="services" className="section-title">
              <T>What you can do</T>
            </h2>
            <div className="tiles">
              <Link href="/patient/records" className="tile">
                <Icon name="records" />
                <span className="tile-title"><T>Health records</T></span>
                <span className="muted"><T>View your medical timeline from all hospitals, clinics, and labs.</T></span>
              </Link>
              <Link href="/patient/upload" className="tile">
                <Icon name="upload" />
                <span className="tile-title"><T>Upload document</T></span>
                <span className="muted"><T>Add your own past health records, discharge summaries, or prescriptions.</T></span>
              </Link>
              <Link href="/patient/consents" className="tile">
                <Icon name="consent" />
                <span className="tile-title"><T>Consents</T></span>
                <span className="muted"><T>Approve, deny or revoke doctors&apos; access to your records.</T></span>
              </Link>
              <Link href="/patient/access-log" className="tile">
                <Icon name="eye" />
                <span className="tile-title"><T>Who viewed my records</T></span>
                <span className="muted"><T>Every look at your records, including refused ones.</T></span>
              </Link>
            </div>
          </section>

          <section aria-labelledby="delete-account">
            <h2 id="delete-account" className="section-title">
              <T>Delete account</T>
            </h2>
            <p className="muted"><T>Permanently remove your account and everything stored in it.</T></p>
            <DeleteAccount key={String(openDelete)} startOpen={openDelete} />
          </section>
        </div>
      </main>
    </>
  );
}
