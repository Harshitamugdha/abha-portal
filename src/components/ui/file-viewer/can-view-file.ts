import type { RecordDTO } from "@/contracts/records";

export function canViewFile(record: Partial<RecordDTO> | null | undefined): boolean {
  if (!record || !record.fileId) {
    return false;
  }
  return typeof record.fileId === "string" && record.fileId.trim() !== "";
}
