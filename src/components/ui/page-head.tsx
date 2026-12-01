import { T } from "@/i18n/t";

type PageHeadProps = {
  kicker: string;
  title: string;
};

export function PageHead({ kicker, title }: PageHeadProps) {
  return (
    <section className="band">
      <div className="container page-head">
        <p className="step-label"><T>{kicker}</T></p>
        <h1 className="auth-title"><T>{title}</T></h1>
      </div>
    </section>
  );
}
