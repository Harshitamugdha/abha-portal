"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useToast } from "@/components/ui/toast";
import { uploadLabResult } from "@/app/actions/lab";

type OrderResultFormProps = {
  orderId: string;
};

export function OrderResultForm({ orderId }: OrderResultFormProps) {
  const router = useRouter();
  const showToast = useToast();
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});

    const form = e.currentTarget;
    const formData = new FormData(form);

    const file = formData.get("file");
    if (!file || !(file instanceof Blob) || file.size === 0) {
      setErrorMsg("Please select a diagnostic report file to upload.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("The file is larger than 5 MB.");
      return;
    }

    startTransition(async () => {
      try {
        const res = await uploadLabResult(formData);
        if (res.ok) {
          showToast("Result uploaded. The order is complete.");
          form.reset();
          router.refresh();
        } else {
          setErrorMsg(res.error.message || "Failed to upload diagnostic result.");
          if (
            res.error.details &&
            typeof res.error.details === "object" &&
            "fieldErrors" in res.error.details
          ) {
            const fe = (res.error.details as { fieldErrors: Record<string, string[]> }).fieldErrors;
            setFieldErrors(fe || {});
          }
        }
      } catch (err: unknown) {
        if (
          err instanceof Error &&
          (err.message.toLowerCase().includes("exceeded") ||
            err.message.toLowerCase().includes("limit") ||
            err.message.toLowerCase().includes("body"))
        ) {
          setErrorMsg("The file is larger than 5 MB.");
        } else {
          setErrorMsg("An unexpected error occurred while uploading. Please try again.");
        }
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="form-fields form-narrow">
      {errorMsg && (
        <p className="error" role="alert" data-testid="upload-error-alert">
          {errorMsg}
        </p>
      )}

      <input type="hidden" name="orderId" value={orderId} />

      <div className="field">
        <label htmlFor="file" className="label">
          Report file (PDF, PNG or JPEG, up to 5 MB)
        </label>
        <input
          type="file"
          id="file"
          name="file"
          accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
          required
          disabled={isPending}
          className="input"
        />
        {fieldErrors.file?.map((err, idx) => (
          <p key={idx} className="error">
            {err}
          </p>
        ))}
      </div>

      <div className="field">
        <label htmlFor="summary" className="label">
          Findings and summary
        </label>
        <textarea
          id="summary"
          name="summary"
          rows={4}
          maxLength={2000}
          required
          disabled={isPending}
          placeholder="For example HbA1c 5.6%, within normal limits"
          className="input"
        />
        <p className="field-hint">
          The patient and doctors with consent can read this (up to 2000 characters).
        </p>
        {fieldErrors.summary?.map((err, idx) => (
          <p key={idx} className="error">
            {err}
          </p>
        ))}
      </div>

      <div className="flex items-center gap-4 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="btn btn-accent btn-large"
        >
          {isPending ? "Uploading…" : "Upload result and complete order"}
        </button>
      </div>
    </form>
  );
}
