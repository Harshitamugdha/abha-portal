"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteAccount } from "@/app/actions/account";
import { useToast } from "@/components/ui/toast";
import { useT } from "@/i18n/language-provider";

const NETWORK_ERROR = "Could not reach the server. Check your connection and try again.";

export function DeleteAccount({ startOpen }: { startOpen: boolean }) {
  const router = useRouter();
  const t = useT();
  const showToast = useToast();
  const [confirming, setConfirming] = useState(startOpen);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    setError("");
    setBusy(true);
    try {
      const result = await deleteAccount({ confirm: typed });
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      showToast("Your account is deleted.");
      router.push("/");
      router.refresh();
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  function handleCancel() {
    setConfirming(false);
    setTyped("");
    setError("");
  }

  if (!confirming) {
    return (
      <button type="button" className="btn btn-secondary" onClick={() => setConfirming(true)}>
        {t("Delete my account")}
      </button>
    );
  }

  return (
    <div className="confirm-panel">
      <p>
        <strong>{t("Delete your account?")}</strong>
      </p>
      <p>{t("Your health records, uploaded files, consents and lab orders will be removed. This cannot be undone.")}</p>
      <label className="label tile-status">
        {t("Type DELETE to confirm")}
        <input
          className="input"
          type="text"
          value={typed}
          autoComplete="off"
          autoFocus
          onChange={(event) => setTyped(event.target.value)}
        />
      </label>
      <div className="row tile-status">
        <button
          type="button"
          className="btn btn-danger"
          disabled={busy || typed !== "DELETE"}
          onClick={handleDelete}
        >
          {busy ? t("Deleting…") : t("Yes, delete my account")}
        </button>
        <button type="button" className="btn btn-secondary" disabled={busy} onClick={handleCancel}>
          {t("Keep my account")}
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
