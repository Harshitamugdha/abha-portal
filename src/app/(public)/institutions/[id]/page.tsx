import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/ui/page-head";
import { PublicNav } from "@/components/ui/public-nav";
import { T } from "@/i18n/t";
import { getPublicInstitution, listInstitutionChoices } from "@/server/records/institutions";
import { INSTITUTION_TYPE_LABELS } from "../type-labels";

export const revalidate = 3600;

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateStaticParams() {
  const institutions = await listInstitutionChoices();
  return institutions.map((institution) => ({ id: institution.id }));
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { id } = await props.params;
  const institution = await getPublicInstitution(id);

  if (!institution) {
    return { title: "Institution not found | ABHA Health Portal" };
  }
  return { title: institution.name + " | ABHA Health Portal" };
}

export default async function InstitutionDetailPage(props: PageProps) {
  const { id } = await props.params;
  const institution = await getPublicInstitution(id);

  if (!institution) {
    notFound();
  }

  return (
    <>
      <PublicNav />
      <main className="landing">
        <PageHead kicker="Participating institution" title={institution.name} />

        <div className="container dashboard">
          <div className="card">
            <dl className="summary">
              <dt>
                <T>Type</T>
              </dt>
              <dd>
                <T>{INSTITUTION_TYPE_LABELS[institution.type]}</T>
              </dd>
              <dt>
                <T>City</T>
              </dt>
              <dd>{institution.city}</dd>
            </dl>
            <Link href="/institutions" className="accent-link">
              <T>Back to all institutions</T>
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
