"use client";

import { useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/ui/toast";
import { Icon } from "@/components/ui/icon";
import { createLabOrder } from "@/app/actions/clinical";
import { LabOrderCreate } from "@/contracts/clinical";
import type { LabOrderDTO } from "@/contracts/lab";
import type { InstitutionChoice } from "@/server/records/institutions";

type LabOrderFormProps = {
  patientId: string;
  patientName: string;
  labs: InstitutionChoice[];
};

type TestRow = {
  id: string;
  name: string;
};

const COMMON_TESTS = [
  "HbA1c",
  "Complete Blood Count (CBC)",
  "Lipid Profile",
  "Thyroid Profile (T3, T4, TSH)",
  "Liver Function Test (LFT)",
  "Kidney Function Test (KFT)",
  "Fasting Blood Sugar",
];

function createInitialTestRow(initialName = ""): TestRow {
  return {
    id: `test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: initialName,
  };
}

export function LabOrderForm({
  patientId,
  patientName,
  labs,
}: LabOrderFormProps) {
  const [labInstitutionId, setLabInstitutionId] = useState(
    labs.length === 1 ? labs[0].id : "",
  );
  const [tests, setTests] = useState<TestRow[]>([createInitialTestRow("HbA1c")]);
  const showToast = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<LabOrderDTO | null>(null);

  function addTest(name = "") {
    if (tests.length >= 10) return;
    setTests((prev) => [...prev, createInitialTestRow(name)]);
  }

  function removeTest(id: string) {
    if (tests.length <= 1) return;
    setTests((prev) => prev.filter((t) => t.id !== id));
  }

  function updateTest(id: string, name: string) {
    setTests((prev) =>
      prev.map((t) => (t.id === id ? { ...t, name } : t)),
    );
  }

  function handleQuickAdd(testName: string) {
    const existingEmpty = tests.find((t) => !t.name.trim());
    if (existingEmpty) {
      updateTest(existingEmpty.id, testName);
    } else if (tests.length < 10) {
      addTest(testName);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const trimmedTests = tests.map((t) => t.name.trim()).filter(Boolean);

    const payload = {
      patientId,
      labInstitutionId,
      tests: trimmedTests,
    };

    // Client-side validation with LabOrderCreate
    const parsed = LabOrderCreate.safeParse(payload);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const pathKey = issue.path.join(".");
        if (!errors[pathKey]) {
          errors[pathKey] = issue.message;
        }
      }
      setFieldErrors(errors);
      setFormError("Please correct the errors in the lab order below.");
      return;
    }

    setIsPending(true);
    try {
      const res = await createLabOrder(payload);

      if (!res.ok) {
        if (res.error.code === "CONSENT_REQUIRED") {
          setFormError(
            "Consent required. You do not have active consent to place lab orders for this patient.",
          );
        } else if (res.error.code === "VALIDATION_FAILED") {
          setFormError(res.error.message || "Validation failed on the submitted lab order.");
        } else {
          setFormError(res.error.message || "Failed to create lab order.");
        }
        return;
      }

      showToast("Lab order placed.");
      setResult(res.data);
    } catch {
      setFormError("An unexpected network error occurred.");
    } finally {
      setIsPending(false);
    }
  }

  if (result) {
    return (
      <div className="form-card success-card form-narrow" role="status">
        <h2>Lab order placed</h2>
        <p>
          The order for {patientName} was sent to {result.labInstitutionName}.
        </p>
        <dl className="summary">
          <dt>Order ID</dt>
          <dd>
            <code>{result.id}</code>
          </dd>
          <dt>Tests</dt>
          <dd>{result.tests.join(", ")}</dd>
          <dt>Status</dt>
          <dd>
            <span className="badge badge-amber">Waiting for result</span>
          </dd>
        </dl>
        <div className="form-actions">
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setTests([createInitialTestRow()]);
            }}
            className="btn btn-secondary"
          >
            Order another test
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
          <p className="error font-medium mb-1">Could not place the order</p>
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
        {/* Lab Picker */}
        <div className="field">
          <label htmlFor="labSelect" className="label">
            Laboratory
          </label>
          <p className="field-hint">The lab that will do these tests</p>
          <select
            id="labSelect"
            value={labInstitutionId}
            onChange={(e) => setLabInstitutionId(e.target.value)}
            className="input input-wide"
            required
          >
            <option value="">Choose laboratory</option>
            {labs.map((lab) => (
              <option key={lab.id} value={lab.id}>
                {lab.name} ({lab.city})
              </option>
            ))}
          </select>
          {fieldErrors.labInstitutionId && (
            <p className="error text-sm mt-1">{fieldErrors.labInstitutionId}</p>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div>
          <p className="label">Common tests</p>
          <div className="flex flex-wrap gap-2">
            {COMMON_TESTS.map((testName) => (
              <button
                key={testName}
                type="button"
                onClick={() => handleQuickAdd(testName)}
                className="btn btn-secondary btn-small"
              >
                <Icon name="add" size={16} />
                {testName}
              </button>
            ))}
          </div>
        </div>

        {/* Tests List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">Requested tests (1 to 10)</h2>
              <p className="field-hint">Add each test the patient needs</p>
            </div>
            <span className="text-sm font-semibold muted">
              {tests.length} / 10 tests
            </span>
          </div>

          {tests.map((testRow, idx) => (
            <div key={testRow.id} className="flex items-center gap-2">
              <span className="text-sm font-bold muted w-6">{idx + 1}</span>
              <input
                type="text"
                value={testRow.name}
                onChange={(e) => updateTest(testRow.id, e.target.value)}
                placeholder="e.g. HbA1c, Complete blood count"
                className="input flex-1"
                required
              />
              {tests.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeTest(testRow.id)}
                  className="btn btn-secondary btn-small"
                  aria-label={`Remove test ${idx + 1}`}
                >
                  <Icon name="remove" size={18} />
                  Remove
                </button>
              )}
            </div>
          ))}

          {fieldErrors.tests && (
            <p className="error text-sm mt-1">{fieldErrors.tests}</p>
          )}

          {tests.length < 10 && (
            <button
              type="button"
              onClick={() => addTest()}
              className="btn btn-secondary btn-small w-full mt-2"
            >
              <Icon name="add" size={18} />
              Add another test ({10 - tests.length} remaining)
            </button>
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
            {isPending ? "Placing order…" : "Place lab order"}
          </button>
        </div>
      </form>
    </div>
  );
}
