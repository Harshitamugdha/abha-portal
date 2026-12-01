import { Icon } from "@/components/ui/icon";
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
          <span className="badge badge-grey">
            {record.institutionName}
          </span>
        </div>
        <span className="text-sm muted">
          <T>Occurred</T>: <When value={record.occurredAt} />
        </span>
      </div>

      {record.authorName && (
        <div>
          <p className="text-sm muted"><T>Author</T></p>
          <p className="text-base font-medium">{record.authorName}</p>
        </div>
      )}

      {record.summary && (
        <div>
          <p className="text-sm muted mb-1"><T>Clinical summary</T></p>
          <p className="text-base whitespace-pre-wrap">{record.summary}</p>
        </div>
      )}

      {isPrescription && record.prescription && (
        <div className="border-t border-(--border) pt-4">
          <h3 className="font-semibold text-base mb-3"><T>Prescription items</T></h3>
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
            <div className="p-3 bg-(--panel) rounded-xl border border-(--border)">
              <span className="text-sm muted block"><T>Pharmacy share code</T></span>
              <span className="code">
                {record.prescription.shareCode}
              </span>
            </div>
            <div>
              <span className="text-sm muted block"><T>Valid until</T></span>
              <span className="text-sm">
                <When value={record.prescription.expiresAt} />
              </span>
            </div>
            <div>
              <span className="text-sm muted block"><T>Dispense status</T></span>
              {record.prescription.dispensedAt ? (
                <span className="badge badge-green">
                  <T>Dispensed on</T> <When value={record.prescription.dispensedAt} />
                </span>
              ) : (
                <span className="badge badge-amber"><T>Not dispensed yet</T></span>
              )}
            </div>
          </div>
        </div>
      )}

      {record.fileId && (
        <div className="border-t border-(--border) pt-4">
          <p className="text-sm muted mb-2"><T>Attached document</T></p>
          <div
            className="p-4 bg-(--panel) border border-(--border) rounded-xl row mb-3"
            style={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <div className="row" style={{ gap: "8px", alignItems: "center" }}>
              <div>
                <p className="text-sm font-medium"><T>Attached medical file</T></p>
                <p className="text-sm muted"><T>Authorized access only (opens inline or in new tab)</T></p>
              </div>
            </div>
            <div className="row" style={{ gap: "8px" }}>
              <a
                href={`/api/v1/files/${record.fileId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <Icon name="external" size={20} />
                <T>Open file</T>
              </a>
            </div>
          </div>
          <FileViewerTrigger record={record} buttonLabel="View file inline" />
        </div>
      )}

      <div className="border-t border-(--border) pt-4 text-sm muted row" style={{ justifyContent: "space-between" }}>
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
