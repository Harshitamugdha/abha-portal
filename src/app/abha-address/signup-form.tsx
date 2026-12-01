"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import type { MyAbhaDTO } from "@/contracts/auth";
import { formatAbha } from "@/contracts/format";
import { useT } from "@/i18n/language-provider";
import { registerPatient } from "./actions";

const NETWORK_ERROR = "Could not reach the server. Check your connection and try again.";

const LAST_STEP = 2;

const STEP_TITLES = [
  { step: 1, title: "Your details" },
  { step: 2, title: "Set a password" },
];

export function SignupForm() {
  const t = useT();
  const showToast = useToast();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<MyAbhaDTO | null>(null);

  function goToStep(nextStep: number) {
    setStep(nextStep);
    headingRef.current?.focus();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (step < LAST_STEP) {
      goToStep(step + 1);
      return;
    }
    createAccount();
  }

  function goBack() {
    setError("");
    goToStep(step - 1);
  }

  async function createAccount() {
    if (password !== repeatPassword) {
      setError("The two passwords are not the same.");
      return;
    }
    setBusy(true);

    try {
      const result = await registerPatient({
        fullName: fullName,
        dob: dob,
        gender: gender,
        mobile: mobile,
        email: email || undefined,
        password: password,
      });
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      setCreated(result.data);
      showToast("Your ABHA address is ready.");
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  let buttonLabel = t("Next step");
  if (step === LAST_STEP) {
    buttonLabel = t("Create my ABHA address");
  }
  if (busy) {
    buttonLabel = t("Saving…");
  }

  if (created) {
    return (
      <div className="form-card success-card" role="status">
        <h2>{t("Your ABHA address is ready.")}</h2>
        <dl className="summary">
          <dt>{t("ABHA address")}</dt>
          <dd>{created.abhaAddress}</dd>
          <dt>{t("ABHA number")}</dt>
          <dd>{formatAbha(created.abhaNumber)}</dd>
        </dl>
        <p>{t("Write this address down. You log in with it, or with your ABHA number, and the password you chose.")}</p>
        <div className="form-actions">
          <Link
            className="btn btn-accent btn-large"
            href={"/login?address=" + encodeURIComponent(created.abhaAddress)}
          >
            {t("Log in with this address")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <div>
        <p className="step-label">{t("Step {step} of 2", { step: step })}</p>
        <h2 ref={headingRef} className="form-step-title" tabIndex={-1}>
          {t(STEP_TITLES[step - 1].title)}
        </h2>
      </div>

      {step === 1 && (
        <>
          <label className="label">
            {t("Full name")}
            <input
              className="input"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              autoComplete="name"
              minLength={2}
              maxLength={100}
              required
            />
          </label>

          <label className="label">
            {t("Date of birth")}
            <input
              className="input"
              type="date"
              value={dob}
              onChange={(event) => setDob(event.target.value)}
              autoComplete="bday"
              required
            />
          </label>

          <label className="label">
            {t("Gender")}
            <select
              className="input"
              value={gender}
              onChange={(event) => setGender(event.target.value)}
              required
            >
              <option value="">{t("Choose")}</option>
              <option value="F">{t("Female")}</option>
              <option value="M">{t("Male")}</option>
              <option value="O">{t("Other")}</option>
            </select>
          </label>

          <label className="label">
            {t("Mobile number")}
            <span className="field-hint">{t("10 digits. We keep only the last 4.")}</span>
            <input
              className="input"
              value={mobile}
              onChange={(event) => setMobile(event.target.value)}
              inputMode="numeric"
              autoComplete="tel-national"
              pattern="[0-9]{10}"
              maxLength={10}
              required
            />
          </label>
        </>
      )}

      {step === 2 && (
        <>
          <p className="muted">{t("We create your ABHA address for you. You log in with it and this password.")}</p>
          <label className="label">
            {t("Password")}
            <span className="field-hint">{t("At least 8 characters")}</span>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
            />
          </label>

          <label className="label">
            {t("Repeat password")}
            <input
              className="input"
              type="password"
              value={repeatPassword}
              onChange={(event) => setRepeatPassword(event.target.value)}
              autoComplete="new-password"
              required
            />
          </label>
          <label className="label">
            {t("Email (optional)")}
            <span className="field-hint">{t("Needed only if you want to log in with an OTP.")}</span>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              maxLength={200}
            />
          </label>
        </>
      )}

      {error && (
        <p className="error" role="alert">
          {t(error)}
        </p>
      )}

      <div className="form-actions">
        {step > 1 && (
          <button className="btn btn-secondary btn-large" type="button" disabled={busy} onClick={goBack}>
            <Icon name="back" size={20} />
            {t("Back")}
          </button>
        )}
        <button className="btn btn-accent btn-large" type="submit" disabled={busy}>
          {buttonLabel}
          {step < LAST_STEP && <Icon name="next" size={20} />}
        </button>
      </div>
    </form>
  );
}
