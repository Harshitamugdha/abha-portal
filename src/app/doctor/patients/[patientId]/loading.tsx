import { LoadingCards } from "@/components/ui/loading-cards";
import { PageHead } from "@/components/ui/page-head";

export default function DoctorPatientViewerLoading() {
  return (
    <main className="landing">
      <PageHead kicker="Doctor viewer" title="Loading patient records…" />

      <div className="container dashboard">
        <LoadingCards />
      </div>
    </main>
  );
}
