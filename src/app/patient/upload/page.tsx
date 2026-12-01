import { redirect } from "next/navigation";
import { PageHead } from "@/components/ui/page-head";
import { TopBar } from "@/components/ui/top-bar";
import { getSession } from "@/server/auth/session";
import { listInstitutionChoices } from "@/server/records/institutions";
import { PATIENT_LINKS } from "../patient-links";
import { UploadDocumentForm } from "./upload-form";
import { T } from "@/i18n/t";

export default async function PatientUploadPage() {
  const user = await getSession();
  if (!user) {
    redirect("/login");
  }

  const institutions = await listInstitutionChoices();

  return (
    <>
      <TopBar name={user.name} links={PATIENT_LINKS} />
      <main className="landing">
        <PageHead kicker="Add to your health record" title="Upload a document" />

        <div className="container dashboard">
          <div className="auth-layout">
            <UploadDocumentForm institutions={institutions} />
            <aside className="help-panel" aria-labelledby="about-uploads">
              <h2 id="about-uploads"><T>What you can upload</T></h2>
              <ul>
                <li><T>Old records from before your hospital joined, such as discharge summaries or prescriptions.</T></li>
                <li><T>A PDF, PNG or JPEG file, up to 5 MB.</T></li>
                <li><T>Doctors see your uploads only while you have given them access to documents.</T></li>
              </ul>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
