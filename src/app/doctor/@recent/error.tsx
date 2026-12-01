"use client";

export default function RecentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="alert-panel" role="alert">
      <h2>Unable to load recent patients</h2>
      <p className="mb-4">
        {error.message || "An unexpected error occurred while loading active patient consents."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="btn btn-secondary btn-small"
      >
        Try again
      </button>
    </div>
  );
}
