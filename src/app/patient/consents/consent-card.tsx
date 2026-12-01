"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { approveConsent, denyConsent, revokeConsent } from "@/app/actions/consent";
import { useToast } from "@/components/ui/toast";
import type { ConsentDTO } from "@/contracts/consent";
import type { ActionResult, RecordType } from "@/contracts/shared";
import { T, When } from "@/i18n/t";
import { useT } from "@/i18n/language-provider";

const NETWORK_ERROR = "Could not reach the server. Check your connection and try again.";

const SCOPE_LABELS: Record<RecordType, string> = {
  ENCOUNTER: "Visits",
  PRESCRIPTION: "Prescriptions",
  LAB_REPORT: "Lab reports",
  DOCUMENT: "Documents",
};

const STATUS_BADGES = {
  REQUESTED: { text: "Waiting for you", className: "badge badge-amber" },
  GRANTED: { text: "Active", className: "badge badge-green" },
  DENIED: { text: "Denied", className: "badge badge-grey" },
  REVOKED: { text: "Revoked", className: "badge badge-red" },
  EXPIRED: { text: "Ended", className: "badge badge-grey" },
};

type Mode = "view" | "approve" | "revoke";

export function ConsentCard({ consent }: { consent: ConsentDTO }) {
  const router = useRouter();
  const showToast = useToast();
  const t = useT();
  const [mode, setMode] = useState<Mode>("view");
  const [ticked, setTicked] = useState<RecordType[]>(consent.scopes);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function toggle(scope: RecordType) {
    if (ticked.includes(scope)) {
      setTicked(ticked.filter((item) => item !== scope));
    } else {
      setTicked([...ticked, scope]);
    }
  }

  async function send(action: () => Promise<ActionResult<ConsentDTO>>, nextTab: string, message: string) {
    setBusy(true);
    setError("");
    try {
      const result = await action();
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      setMode("view");
      showToast(message, { doctor: consent.doctorName });
      router.push("/patient/consents?tab=" + nextTab);
      router.refresh();
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  function approve() {
    send(() => approveConsent({ consentId: consent.id, scopes: ticked }), "active", "{doctor} can now see the records you chose.");
  }

  function deny() {
    send(() => denyConsent({ consentId: consent.id }), "past", "You denied the request from {doctor}.");
  }

  function revoke() {
    send(() => revokeConsent({ consentId: consent.id }), "past", "{doctor} can no longer see your records.");
  }

  const scopeLabels: string[] = [];
  for (const scope of consent.scopes) {
    scopeLabels.push(t(SCOPE_LABELS[scope]));
  }
  const scopeText = scopeLabels.join(", ");

  const waiting = consent.displayStatus === "REQUESTED";
  const active = consent.displayStatus === "GRANTED";
  const badge = STATUS_BADGES[consent.displayStatus];

  return (
    <div className="card">
      <div className="card-head">
        <div>
          <p className="card-title">{consent.doctorName}</p>
          <p className="muted">{consent.institutionName}</p>
        </div>
        <span className={badge.className}>{t(badge.text)}</span>
      </div>

      <dl className="summary">
        <dt><T>Records</T></dt>
        <dd>{scopeText}</dd>
        <dt><T>Purpose</T></dt>
        <dd>{consent.purpose}</dd>
        <dt><T>Duration</T></dt>
        <dd>{t("{days} days", { days: consent.durationDays })}</dd>
        <dt><T>Asked on</T></dt>
        <dd><When value={consent.requestedAt} /></dd>
        {active && consent.validTo && (
          <>
            <dt><T>Access until</T></dt>
            <dd><When value={consent.validTo} /></dd>
          </>
        )}
      </dl>

      {waiting && mode === "view" && (
        <div className="row">
          <button className="btn" disabled={busy} onClick={() => setMode("approve")}>
            <T>Review and approve</T>
          </button>
          <button className="btn btn-secondary" disabled={busy} onClick={deny}>
            <T>Deny</T>
          </button>
        </div>
      )}

      {waiting && mode === "approve" && (
        <div className="approve-panel">
          <fieldset>
            <legend>{t("Choose what {doctor} can see", { doctor: consent.doctorName })}</legend>
            <p className="muted"><T>Untick anything you don&apos;t want to share.</T></p>
            {consent.scopes.map((scope) => (
              <label key={scope} className="check-row">
                <input type="checkbox" checked={ticked.includes(scope)} onChange={() => toggle(scope)} />
                {t(SCOPE_LABELS[scope])}
              </label>
            ))}
          </fieldset>
          <div className="row">
            <button className="btn" disabled={busy || ticked.length === 0} onClick={approve}>
              {t("Approve for {days} days", { days: consent.durationDays })}
            </button>
            <button className="btn btn-secondary" disabled={busy} onClick={() => setMode("view")}>
              <T>Cancel</T>
            </button>
          </div>
        </div>
      )}

      {active && mode === "view" && (
        <button className="btn btn-danger" disabled={busy} onClick={() => setMode("revoke")}>
          <T>Revoke access</T>
        </button>
      )}

      {active && mode === "revoke" && (
        <div className="confirm-panel">
          <p>
            <strong>{t("Revoke access for {doctor}?", { doctor: consent.doctorName })}</strong>
          </p>
          <p>
            {t("They will immediately stop seeing: {records}. Records they wrote themselves stay visible to them.", {
              records: scopeText,
            })}
          </p>
          <div className="row tile-status">
            <button className="btn btn-danger" disabled={busy} onClick={revoke}>
              <T>Yes, revoke access</T>
            </button>
            <button className="btn btn-secondary" disabled={busy} onClick={() => setMode("view")}>
              <T>Keep access</T>
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="error tile-status" role="alert">
          {t(error)}
        </p>
      )}
    </div>
  );
}
