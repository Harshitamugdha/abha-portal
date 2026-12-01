import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { RECORD_TYPE_LABELS } from "@/components/ui/record-labels";
import { RecordTimeline } from "@/components/ui/record-timeline";
import { LabelledNav } from "@/components/ui/labelled-nav";
import { TopBar } from "@/components/ui/top-bar";
import { RecordType } from "@/contracts/shared";
import { getSession } from "@/server/auth/session";
import { listPatientInstitutions, listPatientRecords } from "@/server/records/list";
import { PATIENT_LINKS } from "../patient-links";
import { T } from "@/i18n/t";

function toIsoDate(dateStr?: string, endOfDay = false): string | undefined {
  if (!dateStr) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return endOfDay ? `${dateStr}T23:59:59.999Z` : `${dateStr}T00:00:00.000Z`;
  }
  return dateStr;
}

type PageProps = {
  searchParams: Promise<{
    page?: string;
    type?: string;
    institutionId?: string;
    from?: string;
    to?: string;
  }>;
};

export default async function PatientRecordsPage(props: PageProps) {
  const user = await getSession();
  if (!user) {
    redirect("/login");
  }

  const searchParams = await props.searchParams;

  const queryInput: Record<string, unknown> = {
    patientId: user.id,
    page: searchParams.page,
  };
  if (searchParams.type) queryInput.type = searchParams.type;
  if (searchParams.institutionId) queryInput.institutionId = searchParams.institutionId;
  if (searchParams.from) queryInput.from = toIsoDate(searchParams.from, false);
  if (searchParams.to) queryInput.to = toIsoDate(searchParams.to, true);

  const [data, institutions] = await Promise.all([
    listPatientRecords(user, queryInput),
    listPatientInstitutions(user, user.id).catch(() => []),
  ]);
  const lastPage = Math.max(1, Math.ceil(data.total / data.pageSize));

  const hasFilters = Boolean(
    searchParams.type || searchParams.institutionId || searchParams.from || searchParams.to,
  );

  function pageUrl(targetPage: number) {
    const params = new URLSearchParams();
    if (targetPage > 1) params.set("page", String(targetPage));
    if (searchParams.type) params.set("type", String(searchParams.type));
    if (searchParams.institutionId) params.set("institutionId", String(searchParams.institutionId));
    if (searchParams.from) params.set("from", String(searchParams.from));
    if (searchParams.to) params.set("to", String(searchParams.to));
    const qs = params.toString();
    return qs ? `/patient/records?${qs}` : "/patient/records";
  }

  return (
    <>
      <TopBar name={user.name} links={PATIENT_LINKS} />
      <main className="landing">
        <section className="band">
          <div className="container page-head">
            <p className="step-label"><T>Your medical timeline</T></p>
            <h1 className="auth-title"><T>Health records</T></h1>
          </div>
        </section>

        <div className="container dashboard">
          {/* Plain GET Filter Form */}
          <form method="GET" action="/patient/records" className="card">
            <div className="row" style={{ gap: "16px", alignItems: "flex-end" }}>
              <label className="label" style={{ minWidth: "180px" }}>
                <span><T>Record type</T></span>
                <select name="type" defaultValue={searchParams.type || ""} className="input">
                  <option value=""><T>All types</T></option>
                  {RecordType.options.map((t) => (
                    <option key={t} value={t}>
                      <T>{RECORD_TYPE_LABELS[t]}</T>
                    </option>
                  ))}
                </select>
              </label>

              <label className="label" style={{ minWidth: "180px" }}>
                <span><T>Institution</T></span>
                <select name="institutionId" defaultValue={searchParams.institutionId || ""} className="input">
                  <option value=""><T>All institutions</T></option>
                  {institutions.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="label">
                <span><T>From date</T></span>
                <input
                  type="date"
                  name="from"
                  defaultValue={typeof searchParams.from === "string" ? searchParams.from.slice(0, 10) : ""}
                  className="input"
                />
              </label>

              <label className="label">
                <span><T>To date</T></span>
                <input
                  type="date"
                  name="to"
                  defaultValue={typeof searchParams.to === "string" ? searchParams.to.slice(0, 10) : ""}
                  className="input"
                />
              </label>

              <div className="row" style={{ gap: "8px" }}>
                <button type="submit" className="btn btn-accent">
                  <T>Filter</T>
                </button>
                {hasFilters && (
                  <Link href="/patient/records" className="btn btn-secondary">
                    <T>Clear</T>
                  </Link>
                )}
              </div>
            </div>
          </form>

          {data.items.length === 0 && (
            <EmptyState
              message={
                hasFilters
                  ? "No health records match your selected filters."
                  : "You do not have any health records yet."
              }
              action={
                hasFilters ? (
                  <Link href="/patient/records" className="accent-link">
                    <T>Clear filters</T>
                  </Link>
                ) : (
                  <Link href="/patient/upload" className="btn btn-accent">
                    <T>Upload your first document</T>
                  </Link>
                )
              }
            />
          )}

          {data.items.length > 0 && (
            <div>
              <RecordTimeline records={data.items} />

              <div className="table-footer mt-8">
                <LabelledNav label="Pages" className="row">
                  <div>
                    {data.page > 1 && (
                      <Link className="accent-link icon-link" href={pageUrl(data.page - 1)}>
                        <Icon name="back" size={18} />
                        <T>Newer</T>
                      </Link>
                    )}
                  </div>
                  <span className="muted">
                    <T values={{ page: data.page, last: lastPage, total: data.total }}>
                      {"Page {page} of {last} (records: {total})"}
                    </T>
                  </span>
                  <div>
                    {data.page < lastPage && (
                      <Link className="accent-link icon-link" href={pageUrl(data.page + 1)}>
                        <T>Older</T>
                        <Icon name="next" size={18} />
                      </Link>
                    )}
                  </div>
                </LabelledNav>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
