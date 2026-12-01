import { LoadingCards } from "@/components/ui/loading-cards";
import { T } from "@/i18n/t";

export default function RecordsLoading() {
  return (
    <main className="landing">
      <section className="band">
        <div className="container page-head">
          <p className="step-label"><T>Your medical timeline</T></p>
          <h1 className="auth-title"><T>Health records</T></h1>
        </div>
      </section>

      <div className="container dashboard">
        <LoadingCards />
      </div>
    </main>
  );
}
