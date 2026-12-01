import type { RecordType } from "@/contracts/shared";

export type ConsentFormValues = {
  patientId: string;
  scopes: RecordType[];
  purpose: string;
  durationDays: number | string;
  institutionId?: string;
};

/**
 * Builds a consent-request payload from form values without changing the
 * input object. Trims the purpose and any non-empty institution ID, parses
 * a string duration as an integer, and omits the institution ID when blank.
 */
export function buildConsentRequest(values: ConsentFormValues): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    patientId: values.patientId,
    scopes: values.scopes,
    purpose: typeof values.purpose === "string" ? values.purpose.trim() : values.purpose,
    durationDays:
      typeof values.durationDays === "string"
        ? parseInt(values.durationDays, 10)
        : values.durationDays,
  };

  if (values.institutionId && typeof values.institutionId === "string" && values.institutionId.trim() !== "") {
    payload.institutionId = values.institutionId.trim();
  }

  return payload;
}
