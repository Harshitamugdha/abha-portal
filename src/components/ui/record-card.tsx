import type { ReactNode } from "react";
import Link from "next/link";
import type { RecordDTO } from "@/contracts/records";
import { Badge } from "./badge";
import { RECORD_TYPE_LABELS } from "./record-labels";
import { FileViewerTrigger } from "./file-viewer";
import { T, When } from "@/i18n/t";

export function RecordCard({
  record,
  href,
  showInstitution = true,
  children,
}: {
  record: RecordDTO;
  href?: string | null;
  showInstitution?: boolean;
  children?: ReactNode;
}) {
  const isPrescription = record.type === "PRESCRIPTION" && record.prescription;

  return (
    <article className="card">
      <div className="row" style={{ justifyContent: "space-between", marginBottom: "8px" }}>
        <span className="row" style={{ gap: "8px" }}>
          <Badge><T>{RECORD_TYPE_LABELS[record.type]}</T></Badge>
          {showInstitution && (
            <span className="badge badge-grey">
              {record.institutionName}
            </span>
          )}
        </span>
        <span className="text-sm muted"><When value={record.occurredAt} /></span>
      </div>

      <h3 className="font-semibold text-base mb-1">
        {href ? (
          <Link href={href} className="hover:underline">
            {record.title}
          </Link>
        ) : (
          <span>{record.title}</span>
        )}
      </h3>

      {record.authorName && (
        <p className="text-sm muted mb-2">
          <T>By</T> <span className="font-medium">{record.authorName}</span>
        </p>
      )}

      {record.summary && <p className="text-sm mb-2">{record.summary}</p>}

      {isPrescription && record.prescription && (
        <div className="mt-2 pt-2 border-t border-(--border) text-sm muted">
          <p className="font-medium mb-1">
            <T values={{ count: record.prescription.items.length }}>{"Prescription (medicines: {count})"}</T>
          </p>
          <ul className="list-disc list-inside space-y-0.5 mb-2">
            {record.prescription.items.map((item, idx) => (
              <li key={idx}>
                {item.drug} - {item.dose} ({item.frequency}, <T values={{ days: item.durationDays }}>{"{days} days"}</T>)
              </li>
            ))}
          </ul>
          <p>
            <T>Share code</T>: <span className="code">{record.prescription.shareCode}</span>
          </p>
        </div>
      )}

      <FileViewerTrigger record={record} buttonLabel="View file" />
      {children}
    </article>
  );
}
