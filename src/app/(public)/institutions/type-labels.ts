import type { IconName } from "@/components/ui/icon";
import type { InstitutionType } from "@/contracts/shared";

export const INSTITUTION_ICONS: Record<InstitutionType, IconName> = {
  HOSPITAL: "hospital",
  PHARMACY: "pharmacy",
  LAB: "lab",
};

export const INSTITUTION_TYPE_LABELS: Record<InstitutionType, string> = {
  HOSPITAL: "Hospital",
  PHARMACY: "Pharmacy",
  LAB: "Lab",
};
