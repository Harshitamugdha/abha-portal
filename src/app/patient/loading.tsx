import { LoadingCards } from "@/components/ui/loading-cards";
import { T } from "@/i18n/t";

export default function PatientLoading() {
  return (
    <main className="landing">
      <section className="band">
        <div className="container page-head">
          <p className="step-label"><T>Your account</T></p>
          <h1 className="auth-title"><T>Loading account…</T></h1>
        </div>
      </section>

      <div className="container dashboard">
        <LoadingCards />
      </div>
    </main>
  );
}
