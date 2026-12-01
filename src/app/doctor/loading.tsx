import { LoadingCards } from "@/components/ui/loading-cards";
import { PageHead } from "@/components/ui/page-head";

export default function DoctorLoading() {
  return (
    <main className="landing">
      <PageHead kicker="Doctor portal" title="Loading doctor portal…" />

      <div className="container dashboard">
        <LoadingCards />
      </div>
    </main>
  );
}
