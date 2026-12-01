"use client";

import { useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/ui/toast";
import { Icon } from "@/components/ui/icon";
import { createEncounter } from "@/app/actions/clinical";
import type { RecordDTO } from "@/contracts/records";
import { formatIST } from "@/contracts/format";

type InstitutionChoice = {
  id: string;
  name: string;
};

type EncounterFormProps = {
  patientId: string;
  patientName: string;
  institutions: InstitutionChoice[];
};

/**
 * Records a clinical visit for the patient identified by `patientId`.
 * `patientName` is used in the confirmation, and `institutions` supplies
 * the available hospital choices when more than one institution is present.
 * The form validates required values, submits through the clinical action,
 * and switches to a saved-encounter summary when the action succeeds.
 */

export function EncounterForm({
  patientId,
  patientName,
  institutions,
}: EncounterFormProps) {
  // Shift the current time to IST before formatting it for datetime-local.
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istTime = new Date(now.getTime() + istOffset);
  const defaultDateStr = istTime.toISOString().slice(0, 16);

  const [title, setTitle] = useState("");
  const [occurredAt, setOccurredAt] = useState(defaultDateStr);
  const [summary, setSummary] = useState("");
  const [institutionId, setInstitutionId] = useState("");

  const showToast = useToast();
  // Submission state and returned encounter data control pending feedback,
  // validation/error alerts, and the success view.
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<RecordDTO | null>(null);

  const hasMultipleInstitutions = institutions.length > 1;

  /**
   * Prevents the browser submit default, clears prior alerts, validates
   * required values, and submits trimmed encounter details. Consent and
   * validation responses receive specific messages; unexpected request
   * failures are reported as network errors.
   */

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFieldErrors({ title: "Title is required" });
      return;
    }

    if (!occurredAt) {
      setFieldErrors({ occurredAt: "Date is required" });
      return;
    }

    // Mark the submission as pending so duplicate submissions are
    // disabled while the clinical action runs.
    setIsPending(true);
    try {
      const res = await createEncounter({
        patientId,
        title: trimmedTitle,
        summary: summary.trim() || undefined,
        occurredAt,
        institutionId: hasMultipleInstitutions ? institutionId || undefined : undefined,
      });

      // Give consent and validation failures actionable messages; preserve
      // other action-provided errors when available.
      if (!res.ok) {
        if (res.error.code === "CONSENT_REQUIRED") {
          setFormError(
            "Consent required. You do not have active consent to record clinical visits for this patient.",
          );
        } else if (res.error.code === "VALIDATION_FAILED") {
          setFormError(res.error.message || "Validation failed on the encounter details.");
        } else {
          setFormError(res.error.message || "Failed to record encounter.");
        }
        return;
      }

      showToast("Visit recorded.");
      // A successful action response replaces the form with a formatted
      // saved-encounter summary.
      setResult(res.data);
    } catch {
      setFormError("An unexpected network error occurred.");
    } finally {
      setIsPending(false);
    }
  }

  // The success state summarizes the saved record and offers return
  // and repeat-entry actions.
  if (result) {
    return (
      <div className="form-card success-card form-narrow" role="status">
        <h2>Visit recorded</h2>
        <p>The visit note for {patientName} is saved in their health records.</p>
        <dl className="summary">
          <dt>Title</dt>
          <dd>{result.title}</dd>
          <dt>Date and time</dt>
          <dd>{formatIST(result.occurredAt)}</dd>
          <dt>Hospital</dt>
          <dd>{result.institutionName}</dd>
          <dt>Doctor</dt>
          <dd>{result.authorName || "You"}</dd>
          {result.summary && (
            <>
              <dt>Notes</dt>
              <dd className="pre-line">{result.summary}</dd>
            </>
          )}
        </dl>
        <div className="form-actions">
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setTitle("");
              setSummary("");
            }}
            className="btn btn-secondary"
          >
            Record another visit
          </button>
          <Link href={`/doctor/patients/${encodeURIComponent(patientId)}`} className="btn btn-accent">
            <Icon name="back" size={20} />
            Back to patient records
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {formError && (
        <div className="alert-panel mb-6" role="alert">
          <p className="error font-medium mb-1">Could not record the visit</p>
          <p className="text-sm">{formError}</p>
          {formError.includes("Consent required") && (
            <div className="mt-3">
              <Link
                href={`/doctor/patients/${encodeURIComponent(patientId)}/request-consent`}
                className="accent-link"
              >
                Request consent
              </Link>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-card form-narrow">
        {hasMultipleInstitutions && (
          <div className="field">
            <label htmlFor="institutionSelect" className="label">
              Hospital or clinic
            </label>
            <p className="field-hint">Select the institution where this consultation took place</p>
            <select
              id="institutionSelect"
              value={institutionId}
              onChange={(e) => setInstitutionId(e.target.value)}
              className="input input-wide"
              required
            >
              <option value="">Choose hospital</option>
              {institutions.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Title */}
        <div className="field">
          <label htmlFor="title" className="label">
            Visit title or main reason
          </label>
          <p className="field-hint">For example OPD consultation for fever and body ache</p>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. OPD consultation: follow-up evaluation"
            maxLength={200}
            className="input w-full"
            required
          />
          {fieldErrors.title && (
            <p className="error text-sm mt-1">{fieldErrors.title}</p>
          )}
        </div>

        {/* Date / Time in IST */}
        <div className="field">
          <label htmlFor="occurredAt" className="label">
            Consultation date and time (IST)
          </label>
          <p className="field-hint">Indian Standard Time when the visit occurred</p>
          <input
            id="occurredAt"
            type="datetime-local"
            value={occurredAt}
            onChange={(e) => setOccurredAt(e.target.value)}
            className="input"
            required
          />
          {fieldErrors.occurredAt && (
            <p className="error text-sm mt-1">{fieldErrors.occurredAt}</p>
          )}
        </div>

        {/* Clinical Summary */}
        <div className="field">
          <label htmlFor="summary" className="label">
            Findings and notes (optional)
          </label>
          <p className="field-hint">Clinical examination findings, diagnosis, vitals, or advice (up to 2000 characters)</p>
          <textarea
            id="summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={4}
            maxLength={2000}
            placeholder="e.g. Patient presents with no active complaints. Blood pressure 120/80 mmHg. Advised continued diet modification and review in 3 months."
            className="input w-full"
          />
          {fieldErrors.summary && (
            <p className="error text-sm mt-1">{fieldErrors.summary}</p>
          )}
        </div>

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
            {isPending ? "Saving…" : "Record visit"}
          </button>
        </div>
      </form>
    </div>
  );
}
