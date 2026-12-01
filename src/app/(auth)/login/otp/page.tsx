import Link from "next/link";
import { AuthHelp, AuthShell } from "@/components/ui/auth-art";
import { PublicNav } from "@/components/ui/public-nav";
import { OtpForm } from "./otp-form";
import { readNextPage } from "../next-page";
import { T } from "@/i18n/t";

function text(value: string | string[] | undefined) {
  if (typeof value === "string") {
    return value;
  }
  return "";
}

export default async function OtpPage(props: PageProps<"/login/otp">) {
  const searchParams = await props.searchParams;
  const txnId = text(searchParams.txn);

  return (
    <>
      <PublicNav />
      <main className="auth-page band">
        <div className="container">
          <AuthShell art="patient" caption="Your health records in one place. Doctors see them only when you say yes.">
            <h1 className="auth-title"><T>Enter the OTP</T></h1>

            {!txnId && (
              <div className="form-card">
                <p><T>Your login has expired.</T></p>
                <Link className="btn btn-accent" href="/login">
                  <T>Start again</T>
                </Link>
              </div>
            )}

            {txnId && (
              <>
                <OtpForm
                  firstTxnId={txnId}
                  maskedMobile={text(searchParams.mobile)}
                  abha={text(searchParams.abha)}
                  firstDevOtp={text(searchParams.dev)}
                  next={readNextPage(searchParams.next)}
                />
                <AuthHelp title="Didn't get the OTP?">
                  <ul>
                    <li><T>It can take up to a minute to arrive. Check your spam folder too.</T></li>
                    <li><T>You can ask for a new one after 30 seconds.</T></li>
                    <li><T>The OTP works for 5 minutes and only once.</T></li>
                  </ul>
                </AuthHelp>
              </>
            )}
          </AuthShell>
        </div>
      </main>
    </>
  );
}
