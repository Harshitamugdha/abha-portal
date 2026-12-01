import { LoadingCards } from "@/components/ui/loading-cards";
import { PageHead } from "@/components/ui/page-head";

export default function LabOrderDetailLoading() {
  return (
    <main className="landing">
      <PageHead
        kicker="Diagnostic order"
        title="Loading diagnostic order…"
      />

      <div className="container dashboard">
        <LoadingCards />
      </div>
    </main>
  );
}
