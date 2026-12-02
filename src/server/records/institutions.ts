import "server-only";
import { Id, type InstitutionType } from "@/contracts/shared";
import { db } from "@/server/db";

export type InstitutionChoice = {
  id: string;
  name: string;
  type: InstitutionType;
  city: string;
};

export type PublicInstitutionDTO = InstitutionChoice;

const publicFields = { id: true, name: true, type: true, city: true };

export function toPublicInstitutionDTO(institution: PublicInstitutionDTO): PublicInstitutionDTO {
  return {
    id: institution.id,
    name: institution.name,
    type: institution.type,
    city: institution.city,
  };
}

export async function listInstitutionChoices(): Promise<InstitutionChoice[]> {
  const rows = await db.institution.findMany({ select: publicFields, orderBy: { name: "asc" } });
  return rows.map(toPublicInstitutionDTO);
}

export async function getPublicInstitution(id: string): Promise<PublicInstitutionDTO | null> {
  if (!Id.safeParse(id).success) {
    return null;
  }
  const row = await db.institution.findUnique({ where: { id: id }, select: publicFields });
  if (!row) {
    return null;
  }
  return toPublicInstitutionDTO(row);
}
