"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { T } from "@/i18n/t";
import { useT } from "@/i18n/language-provider";

const NETWORK_ERROR = "Could not reach the server. Check your connection and try again.";

export function StaffLoginForm() {
  const router = useRouter();
  const showToast = useToast();
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const response = await fetch("/api/v1/auth/staff/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email, password: password }),
      });
      const body = await response.json();

      if (!response.ok) {
        setError(body.error.message);
        return;
      }
      showToast("You are logged in.");
      router.push(body.redirectTo);
      router.refresh();
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <label className="label">
        {t("Work email")}
        <input
          className="input input-wide"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          required
        />
      </label>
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

      {error && (
        <p className="error" role="alert">
          {t(error)}
        </p>
      )}

      <div className="form-actions">
        <button className="btn btn-accent btn-large" type="submit" disabled={busy}>
          {busy ? t("Logging in…") : t("Log in")}
        </button>
      </div>

      <p className="form-footer">
        <T>New here?</T>{" "}
        <Link className="accent-link" href="/staff/register">
          <T>Register as staff</T>
        </Link>
        <span className="link-divider" aria-hidden="true">
          |
        </span>
        <T>Patient?</T>{" "}
        <Link className="accent-link" href="/login">
          <T>Log in with ABHA</T>
        </Link>
      </p>
    </form>
  );
}
