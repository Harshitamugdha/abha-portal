"use client";

import Link from "next/link";
import { T } from "@/i18n/t";

export default function RecordsError({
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
          <h1 className="auth-title"><T>Unable to load health records</T></h1>
        </div>
      </section>

      <div className="container dashboard">
        <div className="alert-panel" role="alert">
          <p className="error font-medium mb-2"><T>Something went wrong while retrieving records.</T></p>
          <p className="text-sm text-gray-600 mb-4"><T>{error.message || "Please try again in a few moments."}</T></p>
          <div className="row" style={{ gap: "10px" }}>
            <button onClick={reset} className="btn btn-accent">
              <T>Try again</T>
            </button>
            <Link href="/patient" className="btn btn-secondary">
              <T>Back to dashboard</T>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
