"use client";

import { startTransition, useOptimistic, useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/ui/toast";
import { Icon } from "@/components/ui/icon";
import { useRouter } from "next/navigation";
import { createPrescription } from "@/app/actions/clinical";
import { PrescriptionCreate } from "@/contracts/clinical";
import { formatIST } from "@/contracts/format";
import type { RecordDTO } from "@/contracts/records";
import {
  addPendingPrescription,
  type OptimisticPrescription,
  type PrescriptionDraft,
} from "./optimistic";

type InstitutionChoice = {
  id: string;
  name: string;
};

type PrescribeFormProps = {
  patientId: string;
  patientName: string;
  doctorName?: string;
  institutions: InstitutionChoice[];
  initialPrescriptions?: RecordDTO[];
};

type DrugRow = {
  id: string;
  drug: string;
  dose: string;
  frequency: string;
  durationDays: number | string;
  notes: string;
};

function createInitialRow(): DrugRow {
  return {
    id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    drug: "",
    dose: "1 tablet",
    frequency: "Once a day",
    durationDays: 7,
    notes: "",
  };
}

export function PrescribeForm({
  patientId,
  patientName,
  doctorName = "Dr Kavya Iyer",
  institutions,
  initialPrescriptions = [],
}: PrescribeFormProps) {
  const router = useRouter();

  const [rows, setRows] = useState<DrugRow[]>([createInitialRow()]);
  const [notes, setNotes] = useState("");
  const [institutionId, setInstitutionId] = useState("");

  const showToast = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<{ recordId: string; shareCode: string } | null>(null);

  // React 19 useOptimistic hook with pure addPendingPrescription helper
  const [optimisticPrescriptions, addOptimisticPrescription] = useOptimistic<
    OptimisticPrescription[],
    PrescriptionDraft
  >(initialPrescriptions, (currentList, draft) =>
    addPendingPrescription(currentList, draft),
  );

  const hasMultipleInstitutions = institutions.length > 1;

  function addRow() {
    if (rows.length >= 10) return;
    setRows((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        drug: "",
        dose: "1 tablet",
        frequency: "Once a day",
        durationDays: 7,
        notes: "",
      },
    ]);
  }

  function removeRow(id: string) {
    if (rows.length <= 1) return;
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  function updateRow<K extends keyof Omit<DrugRow, "id">>(id: string, field: K, value: DrugRow[K]) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const items = rows.map((r) => ({
      drug: r.drug.trim(),
      dose: r.dose.trim(),
      frequency: r.frequency.trim(),
      durationDays: Number(r.durationDays),
      notes: r.notes.trim() || undefined,
    }));

    const payload = {
      patientId,
      institutionId: hasMultipleInstitutions ? institutionId || undefined : undefined,
      items,
      notes: notes.trim() || undefined,
    };

    // Client-side validation with PrescriptionCreate
    const parsed = PrescriptionCreate.safeParse(payload);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const pathKey = issue.path.join(".");
        if (!errors[pathKey]) {
          errors[pathKey] = issue.message;
        }
      }
      setFieldErrors(errors);
      setFormError("Please correct the errors in the medication list below.");
      return;
    }

    setIsPending(true);

    const draft: PrescriptionDraft = {
      patientId,
      items,
      notes: notes.trim() || undefined,
      institutionId: payload.institutionId,
      institutionName:
        institutions.find((i) => i.id === payload.institutionId)?.name || "Current Hospital",
      authorName: doctorName,
    };

    // startTransition required by React useOptimistic
    startTransition(async () => {
      // 1. Instantly display pending row marked 'Saving'
      addOptimisticPrescription(draft);

      try {
        const res = await createPrescription(payload);

        if (!res.ok) {
          // Action returned ok: false -> row disappears upon transition completion, error message shown
          if (res.error.code === "CONSENT_REQUIRED") {
            setFormError(
              "Consent required. You do not have an active consent to write prescriptions for this patient.",
            );
          } else if (res.error.code === "VALIDATION_FAILED") {
            setFormError(res.error.message || "Validation failed on the submitted prescription.");
          } else {
            setFormError(res.error.message || "Failed to create prescription.");
          }
          return;
        }

        // On success: show share code and refresh server state
        showToast("Prescription issued.");
        setResult(res.data);
        router.refresh();
      } catch {
        setFormError("An unexpected network error occurred.");
      } finally {
        setIsPending(false);
      }
    });
  }

  if (result) {
    return (
      <div className="space-y-8">
        <div className="form-card success-card form-narrow" role="status">
          <h2>Prescription issued</h2>
          <p>The prescription for {patientName} is saved and valid for 30 days.</p>
          <div className="share-code">
            <p className="muted">Share code</p>
            <p className="share-code-value" data-testid="share-code">
              {result.shareCode}
            </p>
            <p className="muted">Give this code to the patient or the pharmacy.</p>
          </div>
          <div className="form-actions">
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setRows([createInitialRow()]);
                setNotes("");
              }}
              className="btn btn-secondary"
            >
              Write another prescription
            </button>
            <Link href={`/doctor/patients/${encodeURIComponent(patientId)}`} className="btn btn-accent">
              <Icon name="back" size={20} />
              Back to patient records
            </Link>
          </div>
        </div>

        {/* Existing Prescriptions List */}
        <section aria-labelledby="prescriptions-heading" className="space-y-4">
          <h2 id="prescriptions-heading" className="text-lg font-bold">
            Prescriptions for {patientName} ({optimisticPrescriptions.length})
          </h2>
          <div className="space-y-3">
            {optimisticPrescriptions.map((rx) => (
              <PrescriptionRow key={rx.id} prescription={rx} />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {formError && (
        <div className="alert-panel" role="alert">
          <p className="error font-medium mb-1">Could not issue the prescription</p>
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
              Prescribing institution
            </label>
            <p className="field-hint">Select the hospital you are prescribing on behalf of</p>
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

        {/* Dynamic Drug Rows */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">Medicines</h2>
              <p className="field-hint">Add 1 to 10 medicines for {patientName}</p>
            </div>
            <span className="text-sm font-semibold muted">
              {rows.length} / 10 medicines
            </span>
          </div>

          {rows.map((row, index) => {
            const drugKey = `items.${index}.drug`;
            const doseKey = `items.${index}.dose`;
            const freqKey = `items.${index}.frequency`;
            const durationKey = `items.${index}.durationDays`;

            return (
              <div
                key={row.id}
                className="card"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-sm">
                    Medicine {index + 1}
                  </span>
                  {rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      className="btn btn-secondary btn-small"
                      aria-label={`Remove medicine ${index + 1}`}
                    >
                      <Icon name="remove" size={18} />
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Drug Name */}
                  <div className="field">
                    <label className="label">
                      Medicine name
                    </label>
                    <input
                      type="text"
                      value={row.drug}
                      onChange={(e) => updateRow(row.id, "drug", e.target.value)}
                      placeholder="e.g. Paracetamol 650 mg"
                      className="input w-full"
                      required
                    />
                    {fieldErrors[drugKey] && (
                      <p className="error text-sm mt-1">{fieldErrors[drugKey]}</p>
                    )}
                  </div>

                  {/* Dosage */}
                  <div className="field">
                    <label className="label">
                      Dosage
                    </label>
                    <input
                      type="text"
                      value={row.dose}
                      onChange={(e) => updateRow(row.id, "dose", e.target.value)}
                      placeholder="e.g. 1 tablet, 5 ml"
                      className="input w-full"
                      required
                    />
                    {fieldErrors[doseKey] && (
                      <p className="error text-sm mt-1">{fieldErrors[doseKey]}</p>
                    )}
                  </div>

                  {/* Frequency */}
                  <div className="field">
                    <label className="label">
                      Frequency
                    </label>
                    <input
                      type="text"
                      value={row.frequency}
                      onChange={(e) => updateRow(row.id, "frequency", e.target.value)}
                      placeholder="e.g. Twice daily, Once at bedtime"
                      className="input w-full"
                      required
                    />
                    {fieldErrors[freqKey] && (
                      <p className="error text-sm mt-1">{fieldErrors[freqKey]}</p>
                    )}
                  </div>

                  {/* Duration in Days */}
                  <div className="field">
                    <label className="label">
                      Duration in days (1 to 90)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={row.durationDays}
                      onChange={(e) => updateRow(row.id, "durationDays", e.target.value)}
                      className="input w-full"
                      required
                    />
                    {fieldErrors[durationKey] && (
                      <p className="error text-sm mt-1">{fieldErrors[durationKey]}</p>
                    )}
                  </div>
                </div>

                {/* Optional Instructions */}
                <div className="field mt-3">
                  <label className="label">
                    Instructions (optional)
                  </label>
                  <input
                    type="text"
                    value={row.notes}
                    onChange={(e) => updateRow(row.id, "notes", e.target.value)}
                    placeholder="e.g. Take after food, do not crush"
                    className="input w-full"
                  />
                </div>
              </div>
            );
          })}

          {rows.length < 10 && (
            <button
              type="button"
              onClick={addRow}
              className="btn btn-secondary btn-small w-full"
            >
              <Icon name="add" size={18} />
              Add another medicine ({10 - rows.length} remaining)
            </button>
          )}
        </div>

        {/* Overall Clinical Notes */}
        <div className="field">
          <label htmlFor="notes" className="label">
            Advice for the patient (optional)
          </label>
          <p className="field-hint">Any dietary recommendations or follow-up notes (up to 500 characters)</p>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="e.g. Review blood pressure after 2 weeks. Drink plenty of water."
            className="input w-full"
          />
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
            {isPending ? "Issuing…" : "Issue prescription"}
          </button>
        </div>
      </form>

      {/* Optimistic Prescriptions List */}
      <section aria-labelledby="prescriptions-heading" className="space-y-4 pt-4 border-t border-(--border)">
        <div className="flex items-center justify-between">
          <h2 id="prescriptions-heading" className="text-lg font-bold">
            Prescriptions for {patientName}
          </h2>
          <span className="text-sm muted font-semibold">
            {optimisticPrescriptions.length} {optimisticPrescriptions.length === 1 ? "record" : "records"}
          </span>
        </div>

        {optimisticPrescriptions.length === 0 ? (
          <p className="empty">
            No prescriptions on file for this patient.
          </p>
        ) : (
          <div className="space-y-3">
            {optimisticPrescriptions.map((rx) => (
              <PrescriptionRow key={rx.id} prescription={rx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function PrescriptionRow({ prescription }: { prescription: OptimisticPrescription }) {
  const isPending = Boolean(prescription.isPending);
  const items = prescription.prescription?.items || [];

  return (
    <article
      className="card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          {isPending ? (
            <span className="badge badge-amber">Saving…</span>
          ) : (
            <span className="badge badge-navy">Prescription</span>
          )}
          <span className="badge badge-grey">
            {prescription.institutionName}
          </span>
          {prescription.prescription?.shareCode && !isPending && (
            <span className="code">
              Share code: {prescription.prescription.shareCode}
            </span>
          )}
        </div>
        <span className="text-sm muted">
          {isPending ? "Just now" : formatIST(prescription.occurredAt)}
        </span>
      </div>

      <h3 className="font-semibold text-sm mb-1">{prescription.title}</h3>

      {prescription.authorName && (
        <p className="text-sm muted mb-2">
          Prescribed by <span className="font-medium">{prescription.authorName}</span>
        </p>
      )}

      {items.length > 0 && (
        <div className="mt-2 pt-2 border-t border-(--border)">
          <ul className="list-disc list-inside text-sm space-y-0.5">
            {items.map((item, idx) => (
              <li key={idx}>
                <strong>{item.drug}</strong>, {item.dose} ({item.frequency}, {item.durationDays} days)
                {item.notes && <span className="muted">: {item.notes}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {prescription.summary && (
        <p className="text-sm muted mt-2 bg-(--panel) p-2 rounded-xl border border-(--border)">
          Remarks: {prescription.summary}
        </p>
      )}
    </article>
  );
}
