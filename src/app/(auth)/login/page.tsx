import { AuthHelp, AuthShell } from "@/components/ui/auth-art";
import { PublicNav } from "@/components/ui/public-nav";
import { AbhaLoginForm } from "./abha-login-form";
import { readNextPage } from "./next-page";
import { T } from "@/i18n/t";

export default async function AbhaLoginPage(props: PageProps<"/login">) {
  const searchParams = await props.searchParams;
  const next = readNextPage(searchParams.next);
  let address = "";
  if (typeof searchParams.address === "string") {
    address = searchParams.address;
  }

  return (
    <>
      <PublicNav />
      <main className="auth-page band">
        <div className="container">
          <AuthShell art="patient" caption="Your health records in one place. Doctors see them only when you say yes.">
            <h1 className="auth-title"><T>Log in with your ABHA</T></h1>
            <AbhaLoginForm next={next} newAddress={address} />
            <AuthHelp title="Before you start">
              <ul>
                <li><T>Your ABHA number is the 14-digit number on your ABHA card.</T></li>
                <li><T>No password? Choose OTP. We send it to the email or mobile number linked to your ABHA.</T></li>
                <li><T>If you created your ABHA address here, log in with the password you chose.</T></li>
                <li><T>Never share your OTP with anyone, including hospital staff.</T></li>
              </ul>
            </AuthHelp>
          </AuthShell>
        </div>
      </main>
    </>
  );
}
