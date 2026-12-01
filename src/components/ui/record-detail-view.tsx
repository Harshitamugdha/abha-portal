import { Badge } from "@/components/ui/badge";
import { RECORD_TYPE_LABELS } from "@/components/ui/record-labels";
import { FileViewerTrigger } from "@/components/ui/file-viewer";
import type { RecordDTO } from "@/contracts/records";
import { T, When } from "@/i18n/t";

export function RecordDetailView({ record }: { record: RecordDTO }) {
  const isPrescription = record.type === "PRESCRIPTION" && record.prescription;

  return (
    <div className="space-y-6">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div className="row" style={{ gap: "8px" }}>
          <Badge><T>{RECORD_TYPE_LABELS[record.type]}</T></Badge>
          <span className="text-xs font-medium px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
            {record.institutionName}
          </span>
        </div>
        <span className="text-sm text-gray-500">
          <T>Occurred</T>: <When value={record.occurredAt} />
        </span>
      </div>

      {record.authorName && (
        <div>
          <p className="text-sm text-gray-500"><T>Author</T></p>
          <p className="text-base font-medium text-gray-900">{record.authorName}</p>
        </div>
      )}

      {record.summary && (
        <div>
          <p className="text-sm text-gray-500 mb-1"><T>Clinical Summary</T></p>
          <p className="text-base text-gray-800 whitespace-pre-wrap">{record.summary}</p>
        </div>
      )}

      {isPrescription && record.prescription && (
        <div className="border-t border-gray-100 pt-4">
          <h3 className="font-semibold text-base mb-3"><T>Prescription Items</T></h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th><T>Medication</T></th>
                  <th><T>Dosage</T></th>
                  <th><T>Frequency</T></th>
                  <th><T>Duration</T></th>
                  <th><T>Instructions</T></th>
                </tr>
              </thead>
              <tbody>
                {record.prescription.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="font-medium">{item.drug}</td>
                    <td>{item.dose}</td>
                    <td>{item.frequency}</td>
                    <td>
                      <T values={{ days: item.durationDays }}>{"{days} days"}</T>
                    </td>
                    <td>{item.notes || <T>None</T>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="row mt-4" style={{ gap: "20px", flexWrap: "wrap", alignItems: "center" }}>
            <div className="p-3 bg-gray-50 rounded border border-gray-200">
              <span className="text-xs text-gray-500 block"><T>Pharmacy Share Code</T></span>
              <span className="font-mono text-lg font-bold text-teal-900">
                {record.prescription.shareCode}
              </span>
            </div>
            <div>
              <span className="text-xs text-gray-500 block"><T>Valid Until</T></span>
              <span className="text-sm text-gray-700">
                <When value={record.prescription.expiresAt} />
              </span>
            </div>
            <div>
              <span className="text-xs text-gray-500 block"><T>Dispense Status</T></span>
              {record.prescription.dispensedAt ? (
                <span className="badge badge-green">
                  <T>Dispensed on</T> <When value={record.prescription.dispensedAt} />
                </span>
              ) : (
                <span className="badge badge-amber"><T>Undispensed</T></span>
              )}
            </div>
          </div>
        </div>
      )}

      {record.fileId && (
        <div className="border-t border-gray-100 pt-4">
          <p className="text-sm text-gray-500 mb-2"><T>Attached Document</T></p>
          <div
            className="p-4 bg-slate-50 border border-slate-200 rounded row mb-3"
            style={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <div className="row" style={{ gap: "8px", alignItems: "center" }}>
              <div>
                <p className="text-sm font-medium text-slate-800"><T>Attached medical file</T></p>
                <p className="text-xs text-slate-500"><T>Authorized access only (opens inline or in new tab)</T></p>
              </div>
            </div>
            <div className="row" style={{ gap: "8px" }}>
              <a
                href={`/api/v1/files/${record.fileId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                <T>Open file ↗</T>
              </a>
            </div>
          </div>
          <FileViewerTrigger record={record} buttonLabel="View file inline" />
        </div>
      )}

      <div className="border-t border-gray-100 pt-4 text-xs text-gray-400 row" style={{ justifyContent: "space-between" }}>
        <span>
          <T>Record ID</T>: {record.id}
        </span>
        <span>
          <T>Created</T>: <When value={record.createdAt} />
        </span>
      </div>
    </div>
  );
}
