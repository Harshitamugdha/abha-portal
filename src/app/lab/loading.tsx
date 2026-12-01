import { LoadingCards } from "@/components/ui/loading-cards";
import { PageHead } from "@/components/ui/page-head";

export default function LabOrdersLoading() {
  return (
    <main className="landing">
      <PageHead
        kicker="Laboratory"
        title="Lab orders"
      />

      <div className="container dashboard">
        <LoadingCards />
      </div>
    </main>
  );
}
