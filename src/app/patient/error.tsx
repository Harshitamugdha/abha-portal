"use client";

import Link from "next/link";
import { T } from "@/i18n/t";

export default function PatientError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="landing">
      <section className="band">
        <div className="container page-head">
          <p className="step-label"><T>Your account</T></p>
          <h1 className="auth-title"><T>Account dashboard error</T></h1>
        </div>
      </section>

      <div className="container dashboard">
        <div className="alert-panel" role="alert">
          <p className="error font-medium mb-2"><T>Unable to load patient dashboard.</T></p>
          <p className="text-sm text-gray-700 mb-4">
            <T>{error.message || "An unexpected error occurred while loading your account. Please try again."}</T>
          </p>
          <div className="row" style={{ gap: "10px" }}>
            <button
              type="button"
              onClick={() => reset()}
              className="btn btn-accent"
            >
              <T>Try again</T>
            </button>
            <Link href="/" className="btn btn-secondary">
              <T>Go to home</T>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
