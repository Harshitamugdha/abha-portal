import Link from "next/link";
import { redirect } from "next/navigation";
import { LabelledNav } from "@/components/ui/labelled-nav";
import { EmptyState } from "@/components/ui/empty-state";
import { TopBar } from "@/components/ui/top-bar";
import { AccessLogQuery } from "@/contracts/audit";
import { listMyAccessLog } from "@/server/audit/queries";
import { getSession } from "@/server/auth/session";
import { PATIENT_LINKS } from "../patient-links";
import { T, When } from "@/i18n/t";

const ACTION_LABELS: Record<string, string> = {
  "record:list": "Viewed your records",
  "record:read": "Opened a record",
  "file:read": "Opened a file",
  "record:create:clinical": "Added a record",
  "labOrder:create": "Ordered a lab test",
  "labOrder:list:lab": "Viewed a lab order",
  "labResult:upload": "Uploaded a lab result",
  "consent:request": "Asked for access",
  "consent:list": "Checked their consent",
  "patient:lookup": "Looked you up",
  "prescription:lookup": "Looked up a prescription",
  "prescription:dispense": "Dispensed a prescription",
};

function whatHappened(action: string) {
  return ACTION_LABELS[action] || action;
}

function consentText(outcome: string, reason: string | null, purpose: string | null) {
  if (outcome === "DENIED") {
    if (reason === "NO_ACTIVE_CONSENT" || reason === "SCOPE_EXCLUDED") {
      return "No consent at the time";
    }
    return "Refused";
  }
  return purpose || "Not needed";
}

export default async function AccessLogPage(props: PageProps<"/patient/access-log">) {
  const user = await getSession();
  if (!user) {
    redirect("/login");
  }

  const searchParams = await props.searchParams;
  let query = AccessLogQuery.parse({});
  const parsed = AccessLogQuery.safeParse({ page: searchParams.page });
  if (parsed.success) {
    query = parsed.data;
  }
  const log = await listMyAccessLog(user, query);
  const lastPage = Math.max(1, Math.ceil(log.total / log.pageSize));

  return (
    <>
      <TopBar name={user.name} links={PATIENT_LINKS} />
      <main className="landing">
        <section className="band">
          <div className="container page-head">
            <p className="step-label"><T>Your account</T></p>
            <h1 className="auth-title"><T>Who viewed my records</T></h1>
          </div>
        </section>

        <div className="container dashboard">
          <p className="lead">
            <T>Every time someone opens or asks for your records it is listed here, including attempts that were refused.</T>
          </p>

          {log.items.length === 0 && <EmptyState message="Nobody has looked at your records yet." />}

          {log.items.length > 0 && (
            <div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th><T>When</T></th>
                      <th><T>Who</T></th>
                      <th><T>What</T></th>
                      <th><T>Result</T></th>
                      <th><T>Consent used</T></th>
                    </tr>
                  </thead>
                  <tbody>
                    {log.items.map((entry) => (
                      <tr key={entry.id}>
                        <td><When value={entry.at} /></td>
                        <td>
                          <strong>{entry.actorName}</strong>
                          <br />
                          <span className="muted"><T>{entry.actorRole.toLowerCase()}</T></span>
                        </td>
                        <td>
                          <T>{whatHappened(entry.action)}</T>
                        </td>
                        <td>
                          {entry.outcome === "DENIED" ? (
                            <span className="badge badge-red"><T>Refused</T></span>
                          ) : (
                            <span className="badge badge-green"><T>Allowed</T></span>
                          )}
                        </td>
                        <td>
                          <T>{consentText(entry.outcome, entry.reason, entry.consentPurpose)}</T>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                <p className="muted">
                  <span className="badge badge-green"><T>Allowed</T></span> <T>they saw what they asked for.</T>{" "}
                  <span className="badge badge-red"><T>Refused</T></span>{" "}
                  <T>they were stopped and saw nothing.</T>
                </p>
                <LabelledNav label="Pages" className="row">
                  {log.page > 1 && (
                    <Link className="accent-link" href={"/patient/access-log?page=" + (log.page - 1)}>
                      <T>Newer</T>
                    </Link>
                  )}
                  <span className="muted">
                    <T values={{ page: log.page, last: lastPage }}>{"Page {page} of {last}"}</T>
                  </span>
                  {log.page < lastPage && (
                    <Link className="accent-link" href={"/patient/access-log?page=" + (log.page + 1)}>
                      <T>Older</T>
                    </Link>
                  )}
                </LabelledNav>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
