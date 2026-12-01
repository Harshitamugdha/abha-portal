"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { T } from "@/i18n/t";
import { useT } from "@/i18n/language-provider";
import { pageAfterLogin, type NextPage } from "./next-page";

const NETWORK_ERROR = "Could not reach the server. Check your connection and try again.";

const METHODS = {
  number: {
    tab: "ABHA number",
    label: "ABHA number",
    hint: "14 digits, for example 91-1000-0000-0001",
    inputMode: "numeric" as const,
  },
  address: {
    tab: "ABHA address",
    label: "ABHA address",
    hint: "For example asha.verma@abdm",
    inputMode: "email" as const,
  },
};

type Method = "number" | "address";

type AbhaLoginFormProps = {
  next: NextPage;
  newAddress: string;
};

export function AbhaLoginForm({ next, newAddress }: AbhaLoginFormProps) {
  const router = useRouter();
  const showToast = useToast();
  const t = useT();
  const [method, setMethod] = useState<Method>(newAddress ? "address" : "number");
  const [abha, setAbha] = useState(newAddress);
  const [useOtp, setUseOtp] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const current = METHODS[method];

  let buttonLabel = t("Log in");
  if (busy) {
    buttonLabel = t("Logging in…");
  }
  if (useOtp) {
    buttonLabel = t("Send OTP");
    if (busy) {
      buttonLabel = t("Sending OTP…");
    }
  }

  let switchLabel = t("Log in with OTP instead");
  if (useOtp) {
    switchLabel = t("Log in with password instead");
  }

  function chooseMethod(next: Method) {
    setMethod(next);
    setAbha("");
    setPassword("");
    setError("");
  }

  function switchOtpAndPassword() {
    setUseOtp(!useOtp);
    setPassword("");
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (useOtp) {
        await sendOtp();
      } else {
        await logInWithPassword();
      }
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  async function logInWithPassword() {
    const response = await fetch("/api/v1/auth/abha/password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ abha: abha, password: password }),
    });
    const body = await response.json();

    if (!response.ok) {
      setError(body.error.message);
      return;
    }
    showToast("You are logged in.");
    router.push(pageAfterLogin(next));
    router.refresh();
  }

  async function sendOtp() {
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

    const params = new URLSearchParams();
    params.set("txn", body.txnId);
    params.set("mobile", body.maskedMobile);
    params.set("abha", abha);
    if (next) {
      params.set("next", next);
    }
    if (body.devOtp) {
      params.set("dev", body.devOtp);
    }
    router.push("/login/otp?" + params.toString());
  }

  return (
    <div>
      <div className="tabs" role="group" aria-label={t("Log in with")}>
        <button
          type="button"
          className="tab"
          aria-pressed={method === "number"}
          onClick={() => chooseMethod("number")}
        >
          {t(METHODS.number.tab)}
        </button>
        <button
          type="button"
          className="tab"
          aria-pressed={method === "address"}
          onClick={() => chooseMethod("address")}
        >
          {t(METHODS.address.tab)}
        </button>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <label className="label">
          {t(current.label)}
          <span className="field-hint">{t(current.hint)}</span>
          <input
            className="input input-wide"
            value={abha}
            onChange={(event) => setAbha(event.target.value)}
            inputMode={current.inputMode}
            autoComplete="username"
            required
          />
        </label>

        {!useOtp && (
          <label className="label">
            {t("Password")}
            <input
              className="input input-wide"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
        )}

        {error && (
          <p className="error" role="alert">
            {t(error)}
          </p>
        )}

        <div className="form-actions">
          <button className="btn btn-secondary btn-large" type="button" disabled={busy} onClick={switchOtpAndPassword}>
            {switchLabel}
          </button>
          <button className="btn btn-accent btn-large" type="submit" disabled={busy}>
            {buttonLabel}
          </button>
        </div>

        <p className="form-footer">
          <T>New here?</T>{" "}
          <Link className="accent-link" href="/abha-address">
            <T>Create your ABHA address</T>
          </Link>
          <span className="link-divider" aria-hidden="true">
            |
          </span>
          <T>Doctor, lab, pharmacy or admin?</T>{" "}
          <Link className="accent-link" href="/staff/login">
            <T>Staff login</T>
          </Link>
        </p>
      </form>
    </div>
  );
}
