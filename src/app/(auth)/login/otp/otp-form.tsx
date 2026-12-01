"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCountdown } from "./use-countdown";
import { useToast } from "@/components/ui/toast";
import { T } from "@/i18n/t";
import { useT } from "@/i18n/language-provider";
import { pageAfterLogin, type NextPage } from "../next-page";

const NETWORK_ERROR = "Could not reach the server. Check your connection and try again.";

type OtpFormProps = {
  firstTxnId: string;
  maskedMobile: string;
  abha: string;
  firstDevOtp: string;
  next: NextPage;
};

export function OtpForm({ firstTxnId, maskedMobile, abha, firstDevOtp, next }: OtpFormProps) {
  const router = useRouter();
  const showToast = useToast();
  const t = useT();
  const countdown = useCountdown(30);
  const [txnId, setTxnId] = useState(firstTxnId);
  const [devOtp, setDevOtp] = useState(firstDevOtp);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const response = await fetch("/api/v1/auth/abha/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ txnId: txnId, otp: otp }),
      });
      const body = await response.json();

      if (!response.ok) {
        setError(body.error.message);
        return;
      }
      showToast("You are logged in.");
      router.push(pageAfterLogin(next));
      router.refresh();
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    setBusy(true);

    try {
      const response = await fetch("/api/v1/auth/abha/otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ abha: abha }),
      });
      const body = await response.json();

      if (!response.ok) {
        setError(body.error.message);
        return;
      }
      setTxnId(body.txnId);
      setDevOtp(body.devOtp || "");
      setOtp("");
      countdown.restart();
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-card" onSubmit={verify}>
      <p>
        {t("We sent a 6-digit OTP to the email address or mobile number linked to your ABHA (mobile ending {mobile}).", {
          mobile: maskedMobile,
        })}
      </p>
      {devOtp && <p className="hint">{t("Demo OTP: {otp}", { otp: devOtp })}</p>}
      <label className="label">
        {t("OTP")}
        <span className="field-hint"><T>6 digits</T></span>
        <input
          className="input input-short"
          value={otp}
          onChange={(event) => setOtp(event.target.value)}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
        />
      </label>

      {error && (
        <p className="error" role="alert">
          {t(error)}
        </p>
      )}

      <div className="form-actions">
        <button className="btn btn-secondary" type="button" disabled={busy || countdown.left > 0} onClick={resend}>
          {countdown.left > 0 ? t("Resend OTP in {seconds}s", { seconds: countdown.left }) : t("Resend OTP")}
        </button>
        <button className="btn btn-accent btn-large" type="submit" disabled={busy}>
          <T>Verify and log in</T>
        </button>
      </div>

      <p className="form-footer">
        <T>Wrong ABHA?</T>{" "}
        <Link className="accent-link" href="/login">
          <T>Use a different one</T>
        </Link>
      </p>
    </form>
  );
}
