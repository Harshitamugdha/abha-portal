"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ConsentRequired } from "@/components/ui/consent-required";
import { Icon } from "@/components/ui/icon";
import { LoadingCards } from "@/components/ui/loading-cards";
import { EmptyState } from "@/components/ui/empty-state";
import { RecordCard } from "@/components/ui/record-card";
import { groupRecordsByInstitution } from "@/components/ui/group-by-institution";
import { RECORD_TYPE_LABELS } from "@/components/ui/record-labels";
import type { ConsentDTO } from "@/contracts/consent";
import { formatIST } from "@/contracts/format";
import type { RecordDTO } from "@/contracts/records";
import type { Page, RecordType } from "@/contracts/shared";
import { viewerState, type ViewerError } from "./viewer-state";

type PatientViewerProps = {
  patientId: string;
  patientName: string;
  abhaNumberMasked: string;
};

type RecordFilters = {
  type?: RecordType;
  institutionId?: string;
};

export function PatientViewer({
  patientId,
  patientName,
  abhaNumberMasked,
}: PatientViewerProps) {
  const [filters, setFilters] = useState<RecordFilters>({});
  const [page, setPage] = useState(1);

  function changeFilters(newFilters: RecordFilters) {
    setFilters(newFilters);
    setPage(1);
  }

  // 1. Fetch live records for this patient
  const {
    data: recordsData,
    error: recordsError,
    isLoading: recordsLoading,
    refetch: refetchRecords,
  } = useQuery<Page<RecordDTO>, ViewerError>({
    queryKey: ["records", patientId, filters, page],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (filters.type) searchParams.set("type", filters.type);
      if (filters.institutionId) searchParams.set("institutionId", filters.institutionId);

      searchParams.set("page", String(page));
      const url = `/api/v1/patients/${encodeURIComponent(patientId)}/records?${searchParams.toString()}`;
      const res = await fetch(url, { cache: "no-store" });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const err = body.error || { code: "INTERNAL", message: res.statusText };
        throw err;
      }

      return res.json();
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
    retry: false,
  });

  // 2. Fetch latest consent banner
  const { data: consentData } = useQuery<{ consent: ConsentDTO | null }>({
    queryKey: ["consent-latest", patientId],
    queryFn: async () => {
      const res = await fetch(
        `/api/v1/consents/latest?patientId=${encodeURIComponent(patientId)}`,
        { cache: "no-store" },
      );
      if (!res.ok) {
        return { consent: null };
      }
      return res.json();
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
    retry: false,
  });

  // 3. Compute viewer state in ONE pure helper checking error.code === 'CONSENT_REQUIRED' first (TRAPS §4)
  const state = viewerState(recordsError, recordsData, recordsLoading);

  // 4. Memoize records grouped by institution (useMemo)
  const groupedRecords = useMemo(() => {
    return groupRecordsByInstitution(recordsData?.items || []);
  }, [recordsData?.items]);

  const activeConsent = consentData?.consent;
  const isConsentActive =
    activeConsent &&
    activeConsent.status === "GRANTED" &&
    activeConsent.displayStatus === "GRANTED";

  const isFiltered = filters.type !== undefined;
  const userChoseAView = isFiltered || page > 1;
  let showFilters = state === "records";
  if (userChoseAView && (state === "empty" || state === "loading")) {
    showFilters = true;
  }

  let allRecordsLabel = "All records";
  let lastPage = 1;
  if (recordsData) {
    lastPage = Math.max(1, Math.ceil(recordsData.total / recordsData.pageSize));
    if (!isFiltered) {
      allRecordsLabel = `All records (${recordsData.total})`;
    }
  }

  let emptyMessage = "No records in the scopes you have access to.";
  if (isFiltered) {
    emptyMessage = "No records of this type that you have access to.";
  }

  return (
    <div className="space-y-6">
      {/* Patient Header Summary */}
      <div className="card">
        <div
          className="row"
          style={{
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <h1 className="text-xl font-bold">{patientName}</h1>
            <p className="text-sm muted">
              ABHA: <span className="font-mono">{abhaNumberMasked}</span>
            </p>
          </div>
          <div className="row" style={{ gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <Link
              href={`/doctor/patients/${encodeURIComponent(patientId)}/prescribe`}
              className="btn btn-secondary btn-small"
            >
              <Icon name="add" size={18} />
              Prescribe
            </Link>
            <Link
              href={`/doctor/patients/${encodeURIComponent(patientId)}/encounter`}
              className="btn btn-secondary btn-small"
            >
              <Icon name="add" size={18} />
              Record visit
            </Link>
            <Link
              href={`/doctor/patients/${encodeURIComponent(patientId)}/lab-order`}
              className="btn btn-secondary btn-small"
            >
              <Icon name="add" size={18} />
              Order lab test
            </Link>
            <Link
              href={`/doctor/patients/${encodeURIComponent(patientId)}/my-records`}
              className="btn btn-secondary btn-small"
            >
              Records you wrote
            </Link>
            {!isConsentActive && (
              <Link
                href={`/doctor/patients/${encodeURIComponent(patientId)}/request-consent`}
                className="btn btn-small"
              >
                Request consent
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Small banner from /api/v1/consents/latest (scopes and valid until) */}
      {isConsentActive && (
        <aside
          className="notice row"
          style={{
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "8px",
          }}
          aria-label="Active consent details"
        >
          <div className="row" style={{ gap: "8px", alignItems: "center" }}>
            <div>
              <strong>You have access:</strong>{" "}
              <span>{activeConsent.scopes.map((s) => RECORD_TYPE_LABELS[s]).join(", ")}</span>
              {activeConsent.validTo && (
                <span className="ml-2 text-sm">
                  (Valid until {formatIST(activeConsent.validTo)})
                </span>
              )}
            </div>
          </div>
          <p className="text-sm muted">
            To see other record types, ask the patient to revoke this access, then send a new request.
          </p>
        </aside>
      )}

      {showFilters && (
        <div
          className="row"
          style={{ gap: "8px", flexWrap: "wrap", alignItems: "center" }}
        >
          <span className="muted">Show:</span>
          <button
            type="button"
            onClick={() => changeFilters({})}
            className={`btn btn-small ${!filters.type ? "btn-accent" : "btn-secondary"}`}
          >
            {allRecordsLabel}
          </button>
          {(["LAB_REPORT", "PRESCRIPTION", "ENCOUNTER", "DOCUMENT"] as const).map(
            (t) => (
              <button
                key={t}
                type="button"
                onClick={() => changeFilters({ type: t })}
                className={`btn btn-small ${
                  filters.type === t ? "btn-accent" : "btn-secondary"
                }`}
              >
                {RECORD_TYPE_LABELS[t]}
              </button>
            ),
          )}
        </div>
      )}

      {/* Main State Views */}
      {state === "loading" && (
        <LoadingCards />
      )}

      {state === "consent" && (
        <ConsentRequired patientId={patientId} patientName={patientName} />
      )}

      {state === "empty" && (
        <EmptyState message={emptyMessage} />
      )}

      {state === "records" && (
        <div className="space-y-8">
          {groupedRecords.map((group) => (
            <section key={group.institutionId} className="institution-block">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-(--border)">
                <h2 className="text-lg font-bold">{group.institutionName}</h2>
                <span className="text-sm muted font-medium ml-auto">
                  {group.records.length} {group.records.length === 1 ? "record" : "records"}
                </span>
              </div>
              <div className="space-y-3">
                {group.records.map((record) => (
                  <RecordCard key={record.id} record={record} showInstitution={false} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {state === "records" && lastPage > 1 && (
        <nav className="row" aria-label="Pages">
          <button
            type="button"
            className="btn btn-secondary btn-small"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Newer
          </button>
          <span className="muted">
            Page {page} of {lastPage}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-small"
            disabled={page >= lastPage}
            onClick={() => setPage(page + 1)}
          >
            Older
          </button>
        </nav>
      )}

      {state === "error" && (
        <div className="alert-panel" role="alert">
          <p className="error font-medium mb-1">Unable to load records</p>
          <p className="text-sm muted mb-3">
            {recordsError?.message || "An unexpected error occurred while fetching records."}
          </p>
          <button
            type="button"
            onClick={() => refetchRecords()}
            className="btn btn-secondary btn-small"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
