"use client";

import { useState } from "react";
import Link from "next/link";
import { registerStaff } from "./actions";
import { Icon, type IconName } from "@/components/ui/icon";
import { T } from "@/i18n/t";
import { useT } from "@/i18n/language-provider";

const NETWORK_ERROR = "Could not reach the server. Check your connection and try again.";

type Institution = {
  id: string;
  name: string;
  type: string;
};

type RoleChoice = {
  value: string;
  label: string;
  detail: string;
  institutionType: string;
  icon: IconName;
};

const ROLES: RoleChoice[] = [
  { value: "DOCTOR", label: "Doctor", detail: "Works at a hospital", institutionType: "HOSPITAL", icon: "doctor" },
  { value: "PHARMACY", label: "Pharmacy", detail: "Dispenses prescriptions", institutionType: "PHARMACY", icon: "pharmacy" },
  { value: "LAB", label: "Lab", detail: "Uploads test results", institutionType: "LAB", icon: "lab" },
];

function institutionTypeFor(role: string) {
  for (const item of ROLES) {
    if (item.value === role) {
      return item.institutionType;
    }
  }
  return "";
}

export function RegisterForm({ institutions }: { institutions: Institution[] }) {
  const t = useT();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("DOCTOR");
  const [institutionId, setInstitutionId] = useState("");
  const [hprId, setHprId] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const choices: Institution[] = [];
  for (const institution of institutions) {
    if (institution.type === institutionTypeFor(role)) {
      choices.push(institution);
    }
  }

  function changeRole(newRole: string) {
    setRole(newRole);
    setInstitutionId("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    let doctorHprId = undefined;
    if (role === "DOCTOR") {
      doctorHprId = hprId;
    }

    try {
      const result = await registerStaff({
        name: name,
        email: email,
        password: password,
        role: role,
        institutionId: institutionId,
        hprId: doctorHprId,
      });
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      setDone(true);
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="form-card success-card">
        <h2><T>Registration received</T></h2>
        <p>
          {t("Thank you, {name}. An administrator will check your details. You can log in once your account is verified.", {
            name: name,
          })}
        </p>
        <div>
          <Link className="btn btn-accent" href="/staff/login">
            <T>Go to staff login</T>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <fieldset>
        <legend className="form-section"><T>1. Your role</T></legend>
        <div className="role-options">
          {ROLES.map((item) => (
            <label key={item.value} className="role-option">
              <input
                type="radio"
                name="role"
                value={item.value}
                checked={role === item.value}
                onChange={() => changeRole(item.value)}
              />
              <span>
                <strong>{t(item.label)}</strong>
                <span className="field-hint">{t(item.detail)}</span>
              </span>
              <Icon name={item.icon} size={28} />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="form-fields">
        <legend className="form-section"><T>2. Your details</T></legend>
        <label className="label">
          {t("Full name")}
          <input
            className="input input-wide"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            required
          />
        </label>
        <label className="label">
          {t("Work email")}
          <input
            className="input input-wide"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label className="label">
          {t("Password")}
          <span className="field-hint"><T>At least 8 characters</T></span>
          <input
            className="input input-wide"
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
          {t("Where you work")}
          <select
            className="input input-wide"
            value={institutionId}
            onChange={(event) => setInstitutionId(event.target.value)}
            required
          >
            <option value=""><T>Choose…</T></option>
            {choices.map((institution) => (
              <option key={institution.id} value={institution.id}>
                {institution.name}
              </option>
            ))}
          </select>
        </label>
        {role === "DOCTOR" && (
          <label className="label">
            {t("HPR ID")}
            <span className="field-hint"><T>Your Healthcare Professional Registry ID</T></span>
            <input
              className="input input-wide"
              value={hprId}
              onChange={(event) => setHprId(event.target.value)}
              required
            />
          </label>
        )}
      </fieldset>

      {error && (
        <p className="error" role="alert">
          {t(error)}
        </p>
      )}

      <div className="form-actions">
        <button className="btn btn-accent btn-large" type="submit" disabled={busy}>
          {busy ? t("Registering…") : t("Register")}
        </button>
      </div>

      <p className="form-footer">
        <T>Already registered?</T>{" "}
        <Link className="accent-link" href="/staff/login">
          <T>Staff login</T>
        </Link>
      </p>
    </form>
  );
}
