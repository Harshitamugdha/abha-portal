"use client";

import { useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/ui/toast";
import { Icon } from "@/components/ui/icon";
import { RECORD_TYPE_LABELS } from "@/components/ui/record-labels";
import { requestConsent } from "@/app/actions/consent";
import type { ConsentDTO } from "@/contracts/consent";
import { ConsentRequest } from "@/contracts/consent";
import type { RecordType } from "@/contracts/shared";
import { buildConsentRequest } from "./form-helper";

type InstitutionChoice = {
  id: string;
  name: string;
};

type ConsentRequestFormProps = {
  patientId: string;
  patientName: string;
  institutions: InstitutionChoice[];
  existingOpenRequest: ConsentDTO | null;
};

const ALL_SCOPES: Array<{ type: RecordType; label: string; desc: string }> = [
  { type: "ENCOUNTER", label: "Visits", desc: "Outpatient and inpatient consultation notes" },
  { type: "PRESCRIPTION", label: "Prescriptions", desc: "Prescribed medicines, dosages, and share codes" },
  { type: "LAB_REPORT", label: "Lab reports", desc: "Blood tests, panels, pathology, and diagnostic results" },
  { type: "DOCUMENT", label: "Documents", desc: "Uploaded clinical files, discharge summaries, and scans" },
];

export function ConsentRequestForm({
  patientId,
  patientName,
  institutions,
  existingOpenRequest,
}: ConsentRequestFormProps) {
  const [scopes, setScopes] = useState<RecordType[]>(["PRESCRIPTION", "LAB_REPORT"]);
  const [durationDays, setDurationDays] = useState<number | string>(7);
  const [purpose, setPurpose] = useState("");
  const [institutionId, setInstitutionId] = useState("");

  const showToast = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<{
    consent: ConsentDTO;
    isExisting: boolean;
  } | null>(null);

  const hasMultipleInstitutions = institutions.length > 1;

  function toggleScope(scope: RecordType) {
    setScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    // Build plain object payload using pure helper
    const payload = buildConsentRequest({
      patientId,
      scopes,
      purpose,
      durationDays,
      institutionId: hasMultipleInstitutions ? institutionId : undefined,
    });

    // Client-side validation with ConsentRequest schema
    const parsed = ConsentRequest.safeParse(payload);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!errors[key]) {
          errors[key] = issue.message;
        }
      }
      setFieldErrors(errors);
      return;
    }

    setIsPending(true);
    try {
      // Call Harshita's action with a plain object
      const res = await requestConsent(payload);

      if (!res.ok) {
        if (res.error.code === "VALIDATION_FAILED") {
          const details = res.error.details as
            | { fieldErrors?: Record<string, string[]> }
            | undefined;
          if (details?.fieldErrors) {
            const errors: Record<string, string> = {};
            for (const [key, msgs] of Object.entries(details.fieldErrors)) {
              if (msgs && msgs.length > 0) {
                errors[key] = msgs[0];
              }
            }
            setFieldErrors(errors);
          } else {
            setFormError(res.error.message);
          }
        } else if (res.error.code === "CONFLICT") {
          setFormError(res.error.message || "A consent request or active grant already exists for this patient.");
        } else {
          setFormError(res.error.message || "Failed to submit consent request.");
        }
        return;
      }

      // Check if the returned consent is an already open request
      const isAlreadyOpen =
        existingOpenRequest?.id === res.data.id ||
        new Date().getTime() - new Date(res.data.requestedAt).getTime() > 4000;

      if (isAlreadyOpen) {
        showToast("This request is already open.");
      } else {
        showToast("Request sent to {name}.", { name: patientName });
      }
      setResult({
        consent: res.data,
        isExisting: isAlreadyOpen,
      });
    } catch {
      setFormError("An unexpected error occurred while communicating with the server.");
    } finally {
      setIsPending(false);
    }
  }

  if (result) {
    return (
      <div className="form-card success-card form-narrow" role="status">
        <h2>{result.isExisting ? "Request already open" : "Waiting for the patient"}</h2>
        <p>
          {result.isExisting
            ? `A request for ${patientName} is already open and waiting for their answer.`
            : `Your request was sent to ${patientName}. Their records appear in your viewer once they approve it.`}
        </p>
        <dl className="summary">
          <dt>Record types</dt>
          <dd>{result.consent.scopes.map((scope) => RECORD_TYPE_LABELS[scope]).join(", ")}</dd>
          <dt>Duration</dt>
          <dd>{result.consent.durationDays} days</dd>
          <dt>Purpose</dt>
          <dd>{result.consent.purpose}</dd>
          <dt>Status</dt>
          <dd>
            <span className="badge badge-amber">Waiting for the patient</span>
          </dd>
        </dl>
        <div className="form-actions">
          <Link href={`/doctor/patients/${encodeURIComponent(patientId)}`} className="btn btn-accent btn-large">
            <Icon name="back" size={20} />
            Back to patient records
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {existingOpenRequest && (
        <div className="alert-panel mb-6" role="status">
          <p className="font-semibold mb-1">Request already open</p>
          <p className="text-sm mb-2">
            You already have an open request waiting for {patientName} (purpose: &quot;{existingOpenRequest.purpose}&quot;).
            Submitting again will not create a duplicate.
          </p>
          <Link
            href={`/doctor/patients/${encodeURIComponent(patientId)}`}
            className="accent-link icon-link"
          >
            <Icon name="back" size={18} />
            Back to patient records
          </Link>
        </div>
      )}

      {formError && (
        <div className="alert-panel mb-6" role="alert">
          <p className="error font-medium mb-1">Request error</p>
          <p className="text-sm">{formError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-card form-narrow">
        {/* Scopes */}
        <fieldset className="border-0 p-0 m-0">
          <legend>
            Record types requested (at least one)
          </legend>
          <p className="field-hint mb-3">Ask only for what you need</p>

          <div className="space-y-3">
            {ALL_SCOPES.map((scope) => {
              const isChecked = scopes.includes(scope.type);
              return (
                <label
                  key={scope.type}
                  className="role-option"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleScope(scope.type)}
                    className="mt-1"
                  />
                  <div>
                    <strong>{scope.label}</strong>
                    <span className="muted">{scope.desc}</span>
                  </div>
                </label>
              );
            })}
          </div>
          {fieldErrors.scopes && (
            <p className="error text-sm mt-2">{fieldErrors.scopes}</p>
          )}
        </fieldset>

        {/* Duration */}
        <label className="label">
          Access duration (days)
          <span className="field-hint">Between 1 and 30 days (default: 7)</span>
          <input
            type="number"
            min="1"
            max="30"
            value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)}
            className="input"
            required
          />
          {fieldErrors.durationDays && (
            <p className="error text-sm mt-1">{fieldErrors.durationDays}</p>
          )}
        </label>

        {/* Purpose */}
        <label className="label">
          Clinical purpose
          <span className="field-hint">Explain why you need this access (3 to 120 characters)</span>
          <input
            type="text"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="e.g. Follow-up consultation"
            maxLength={120}
            className="input"
            required
          />
          {fieldErrors.purpose && (
            <p className="error text-sm mt-1">{fieldErrors.purpose}</p>
          )}
        </label>

        {/* Multi-institution select (only when doctor belongs to > 1 institution, Part C) */}
        {hasMultipleInstitutions && (
          <label className="label">
            Institution requesting for
            <span className="field-hint">You practice at multiple institutions; select which one</span>
            <select
              value={institutionId}
              onChange={(e) => setInstitutionId(e.target.value)}
              className="input"
              required
            >
              <option value="">Choose institution</option>
              {institutions.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.name}
                </option>
              ))}
            </select>
            {fieldErrors.institutionId && (
              <p className="error text-sm mt-1">{fieldErrors.institutionId}</p>
            )}
          </label>
        )}

        {/* Submit actions */}
        <div className="form-actions">
          <Link
            href={`/doctor/patients/${encodeURIComponent(patientId)}`}
            className="btn btn-secondary"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="btn btn-accent btn-large"
          >
            {isPending ? "Sending request…" : "Send access request"}
          </button>
        </div>
      </form>
    </div>
  );
}
