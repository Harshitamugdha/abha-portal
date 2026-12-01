import { LoadingCards } from "@/components/ui/loading-cards";
export default function DoctorPatientsLoading() {
  return (
    <main className="landing">
      <section className="band">
        <div className="container page-head">
          <p className="step-label">Doctor portal</p>
          <h1 className="auth-title">Find a patient</h1>
        </div>
      </section>

      <div className="container dashboard">
        <LoadingCards />
      </div>
    </main>
  );
}
