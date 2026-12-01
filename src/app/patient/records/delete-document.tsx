"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteDocument } from "@/app/actions/records";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import type { RecordDTO } from "@/contracts/records";
import { useT } from "@/i18n/language-provider";

const NETWORK_ERROR = "Could not reach the server. Check your connection and try again.";

type DeleteDocumentProps = {
  record: RecordDTO;
  goToList: boolean;
};

export function DeleteDocument({ record, goToList }: DeleteDocumentProps) {
  const router = useRouter();
  const t = useT();
  const showToast = useToast();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const uploadedByPatient = record.type === "DOCUMENT" && record.authorId === null;
  if (!uploadedByPatient) {
    return null;
  }

  async function handleDelete() {
    setError("");
    setBusy(true);
    try {
      const result = await deleteDocument({ recordId: record.id });
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      showToast("Document deleted.");
      if (goToList) {
        router.replace("/patient/records");
      }
      router.refresh();
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  if (!confirming) {
    return (
      <div className="tile-status">
        <button type="button" className="btn btn-secondary btn-small" onClick={() => setConfirming(true)}>
          <Icon name="remove" size={18} />
          {t("Delete")}
        </button>
      </div>
    );
  }

  return (
    <div className="confirm-panel tile-status">
      <p>
        <strong>{t("Delete {title}?", { title: record.title })}</strong>
      </p>
      <p>{t("You and your doctors will no longer see it. This cannot be undone.")}</p>
      <div className="row tile-status">
        <button type="button" className="btn btn-danger" disabled={busy} onClick={handleDelete}>
          {busy ? t("Deleting…") : t("Yes, delete")}
        </button>
        <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => setConfirming(false)}>
          {t("Keep it")}
        </button>
      </div>
      {error && (
        <p className="error tile-status" role="alert">
          {t(error)}
        </p>
      )}
    </div>
  );
}
