import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { PageHead } from "@/components/ui/page-head";
import { PublicNav } from "@/components/ui/public-nav";
import { T } from "@/i18n/t";
import { listInstitutionChoices } from "@/server/records/institutions";
import { INSTITUTION_ICONS, INSTITUTION_TYPE_LABELS } from "./type-labels";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Participating institutions | ABHA Health Portal",
  description: "Hospitals, labs and pharmacies that take part in the ABHA Health Portal.",
};

export default async function InstitutionsDirectoryPage() {
  const institutions = await listInstitutionChoices();

  return (
    <>
      <PublicNav />
      <main className="landing">
        <PageHead kicker="Public directory" title="Participating institutions" />

        <div className="container dashboard">
          <p className="lead">
            <T>Hospitals, labs and pharmacies that take part in this portal.</T>
          </p>

          <div className="tiles">
            {institutions.map((institution) => (
              <Link key={institution.id} href={"/institutions/" + institution.id} className="tile">
                <Icon name={INSTITUTION_ICONS[institution.type]} />
                <span className="tile-title">{institution.name}</span>
                <span className="muted">{institution.city}</span>
                <span className="row tile-status">
                  <span className="badge badge-grey">
                    <T>{INSTITUTION_TYPE_LABELS[institution.type]}</T>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
