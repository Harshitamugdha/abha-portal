import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { PageHead } from "@/components/ui/page-head";
import { RecordCard } from "@/components/ui/record-card";
import { TopBar } from "@/components/ui/top-bar";
import { PageQuery } from "@/contracts/shared";
import { getSession } from "@/server/auth/session";
import { getPatientHeader } from "@/server/clinical/lookup";
import { ApiError } from "@/server/http";
import { listRecordsIWrote } from "@/server/records/authored";
import { DOCTOR_LINKS } from "../../../doctor-links";

export default async function MyRecordsPage(props: PageProps<"/doctor/patients/[patientId]/my-records">) {
  const user = await getSession();
  if (!user) {
    redirect("/staff/login");
  }

  const { patientId } = await props.params;
  const searchParams = await props.searchParams;

  let query = PageQuery.parse({});
  const parsed = PageQuery.safeParse({ page: searchParams.page });
  if (parsed.success) {
    query = parsed.data;
  }

  let header;
  try {
    header = await getPatientHeader(user, patientId);
  } catch (error) {
    if (error instanceof ApiError && error.code === "NOT_FOUND") {
      notFound();
    }
    throw error;
  }

  const records = await listRecordsIWrote(user, patientId, query);
  const lastPage = Math.max(1, Math.ceil(records.total / records.pageSize));
  const viewerHref = "/doctor/patients/" + encodeURIComponent(patientId);

  return (
    <>
      <TopBar name={user.name} links={DOCTOR_LINKS} />
      <main className="landing">
        <PageHead kicker="Records you wrote" title={header.name} />

        <div className="container dashboard">
          <Link href={viewerHref} className="accent-link icon-link">
            <Icon name="back" size={18} />
            Back to patient records
          </Link>
          <p className="muted">You can always see what you wrote yourself, even after consent ends.</p>

          {records.items.length === 0 && <EmptyState message="You have not written any records for this patient." />}

          <div className="space-y-3">
            {records.items.map((record) => (
              <RecordCard key={record.id} record={record} />
            ))}
          </div>

          {lastPage > 1 && (
            <nav className="row" aria-label="Pages">
              {records.page > 1 && (
                <Link className="accent-link" href={viewerHref + "/my-records?page=" + (records.page - 1)}>
                  Newer
                </Link>
              )}
              <span className="muted">
                Page {records.page} of {lastPage}
              </span>
              {records.page < lastPage && (
                <Link className="accent-link" href={viewerHref + "/my-records?page=" + (records.page + 1)}>
                  Older
                </Link>
              )}
            </nav>
          )}
        </div>
      </main>
    </>
  );
}
