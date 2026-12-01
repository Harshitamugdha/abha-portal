import { AuthHelp, AuthShell } from "@/components/ui/auth-art";
import { PublicNav } from "@/components/ui/public-nav";
import { StaffLoginForm } from "./staff-login-form";
import { T } from "@/i18n/t";

export default function StaffLoginPage() {
  return (
    <>
      <PublicNav />
      <main className="auth-page band">
        <div className="container">
          <AuthShell art="staff" caption="See a patient's records only with their consent, and only while it lasts.">
            <p className="step-label"><T>Doctors, labs, pharmacies and administrators</T></p>
            <h1 className="auth-title"><T>Staff login</T></h1>
            <StaffLoginForm />
            <AuthHelp title="Before you log in">
              <ul>
                <li><T>Use the work email you registered with.</T></li>
                <li><T>A new account works only after an administrator has verified it.</T></li>
                <li><T>Forgotten your password? Ask your institution&apos;s administrator.</T></li>
              </ul>
            </AuthHelp>
          </AuthShell>
        </div>
      </main>
    </>
  );
}
