import { AuthHelp, AuthShell } from "@/components/ui/auth-art";
import { PublicNav } from "@/components/ui/public-nav";
import { listInstitutionsForRegistration } from "@/server/auth/register";
import { RegisterForm } from "./register-form";
import { T } from "@/i18n/t";

export const dynamic = "force-dynamic";

export default async function StaffRegisterPage() {
  const institutions = await listInstitutionsForRegistration();

  return (
    <>
      <PublicNav />
      <main className="auth-page band">
        <div className="container">
          <AuthShell
            art="staff"
            caption="See a patient's records only with their consent, and only while it lasts."
            aside={
              <AuthHelp title="What happens next">
                <ol className="help-steps">
                  <li><T>You register here with your work details.</T></li>
                  <li><T>An administrator checks your role and, for doctors, your HPR ID.</T></li>
                  <li><T>Once verified, you log in with your email and password.</T></li>
                </ol>
                <p className="muted"><T>Patients don&apos;t register here. They log in with their ABHA number.</T></p>
              </AuthHelp>
            }
          >
            <p className="step-label"><T>Doctors, labs and pharmacies</T></p>
            <h1 className="auth-title"><T>Register as staff</T></h1>
            <RegisterForm institutions={institutions} />
          </AuthShell>
        </div>
      </main>
    </>
  );
}
