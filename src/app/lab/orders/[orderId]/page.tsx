import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { formatIST } from "@/contracts/format";
import { Icon } from "@/components/ui/icon";
import { PageHead } from "@/components/ui/page-head";
import { TopBar } from "@/components/ui/top-bar";
import { getSession } from "@/server/auth/session";
import { ApiError } from "@/server/http";
import { getLabOrder } from "@/server/lab/get";
import { OrderResultForm } from "./order-result-form";

const LAB_LINKS = [{ href: "/lab", label: "Lab orders" }];

type PageProps = {
  params: Promise<{ orderId: string }>;
};

export default async function LabOrderDetailPage({ params }: PageProps) {
  const user = await getSession();
  if (!user) {
    redirect("/staff/login");
  }
  if (user.role === "PATIENT") {
    redirect("/patient");
  }
  if (user.role === "DOCTOR") {
    redirect("/doctor");
  }
  if (user.role !== "LAB") {
    redirect("/");
  }

  const { orderId } = await params;

  let order;
  try {
    order = await getLabOrder(user, orderId);
  } catch (error) {
    if (error instanceof ApiError && error.code === "NOT_FOUND") {
      notFound();
    }
    throw error;
  }

  const isCompleted = order.status === "COMPLETED";

  return (
    <>
      <TopBar name={user.name} links={LAB_LINKS} />
      <main className="landing">
        <PageHead kicker="Lab order" title={"Tests for " + order.patientName} />

        <div className="container dashboard">
          <Link href="/lab" className="accent-link icon-link">
            <Icon name="back" size={18} />
            Back to lab orders
          </Link>

          <div className="form-card">
            <dl className="summary">
              <dt>Status</dt>
              <dd>
                <span className={isCompleted ? "badge badge-green" : "badge badge-amber"}>
                  {isCompleted ? "Completed" : "Waiting for result"}
                </span>
              </dd>
              <dt>Patient</dt>
              <dd>{order.patientName}</dd>
              <dt>Ordered by</dt>
              <dd>{order.orderedByName}</dd>
              <dt>Lab</dt>
              <dd>{order.labInstitutionName}</dd>
              <dt>Ordered on</dt>
              <dd>{formatIST(order.createdAt)}</dd>
              <dt>Tests</dt>
              <dd>{order.tests.join(", ")}</dd>
            </dl>

            {isCompleted && order.result && (
              <section aria-labelledby="result-title">
                <h2 id="result-title" className="form-section">
                  Result
                </h2>
                <dl className="summary">
                  <dt>Report</dt>
                  <dd>{order.result.title}</dd>
                  <dt>Completed on</dt>
                  <dd>{formatIST(order.result.occurredAt)}</dd>
                  <dt>Findings</dt>
                  <dd className="pre-line">{order.result.summary || "No summary given."}</dd>
                </dl>
                {order.result.fileId && (
                  <a
                    href={"/api/v1/files/" + order.result.fileId}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    Open report file
                  </a>
                )}
              </section>
            )}

            {!isCompleted && (
              <section aria-labelledby="upload-title">
                <h2 id="upload-title" className="form-section">
                  Upload the result
                </h2>
                <OrderResultForm orderId={order.id} />
              </section>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
