import { AuthHelp, AuthShell } from "@/components/ui/auth-art";
import { PublicNav } from "@/components/ui/public-nav";
import { AbhaLoginForm } from "./abha-login-form";
import { T } from "@/i18n/t";

export default function AbhaLoginPage() {
  return (
    <>
      <PublicNav />
      <main className="auth-page band">
        <div className="container">
          <AuthShell art="patient" caption="Your health records in one place. Doctors see them only when you say yes.">
            <p className="step-label"><T>Step 1 of 2</T></p>
            <h1 className="auth-title"><T>Log in with your ABHA</T></h1>
            <AbhaLoginForm />
            <AuthHelp title="Before you start">
              <ul>
                <li><T>Your ABHA number is the 14-digit number on your ABHA card.</T></li>
                <li><T>We send a one-time password (OTP) to the email or mobile number linked to your ABHA.</T></li>
                <li><T>Never share your OTP with anyone, including hospital staff.</T></li>
              </ul>
            </AuthHelp>
          </AuthShell>
        </div>
      </main>
    </>
  );
}
