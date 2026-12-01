import Link from "next/link";

export function ConsentRequired({
  patientId,
  patientName = "this patient",
}: {
  patientId: string;
  patientName?: string;
}) {
  return (
    <div className="alert-panel" role="alert">
      <h2>Consent required</h2>
      <p className="mb-4">
        You do not have active consent to view medical records for {patientName}. You must request and receive
        scoped, time-bound consent from the patient before their records can be accessed.
      </p>
      <div>
        <Link
          href={`/doctor/patients/${encodeURIComponent(patientId)}/request-consent`}
          className="btn btn-accent"
        >
          Request access
        </Link>
      </div>
    </div>
  );
}
