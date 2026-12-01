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
}: {
  record: RecordDTO;
  href?: string | null;
  showInstitution?: boolean;
}) {
  const isPrescription = record.type === "PRESCRIPTION" && record.prescription;

  return (
    <article className="card">
      <div className="row" style={{ justifyContent: "space-between", marginBottom: "8px" }}>
        <span className="row" style={{ gap: "8px" }}>
          <Badge><T>{RECORD_TYPE_LABELS[record.type]}</T></Badge>
          {showInstitution && (
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
              {record.institutionName}
            </span>
          )}
        </span>
        <span className="text-xs text-gray-500"><When value={record.occurredAt} /></span>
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
        <p className="text-xs text-gray-600 mb-2">
          <T>By</T> <span className="font-medium">{record.authorName}</span>
        </p>
      )}

      {record.summary && <p className="text-sm text-gray-700 mb-2">{record.summary}</p>}

      {isPrescription && record.prescription && (
        <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-600">
          <p className="font-medium text-gray-700 mb-1">
            <T values={{ count: record.prescription.items.length }}>{"Prescription (medicines: {count})"}</T>
          </p>
          <ul className="list-disc list-inside space-y-0.5 mb-2">
            {record.prescription.items.map((item, idx) => (
              <li key={idx}>
                {item.drug} - {item.dose} ({item.frequency}, <T values={{ days: item.durationDays }}>{"{days} days"}</T>)
              </li>
            ))}
          </ul>
          <p className="font-mono text-xs bg-gray-50 p-1 rounded inline-block">
            <T>Share code</T>: <span className="font-semibold text-teal-900">{record.prescription.shareCode}</span>
          </p>
        </div>
      )}

      <FileViewerTrigger record={record} buttonLabel="View file" />
    </article>
  );
}
