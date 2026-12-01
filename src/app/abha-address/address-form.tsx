"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAbhaAddress } from "@/app/actions/profile";
import { useToast } from "@/components/ui/toast";
import { useT } from "@/i18n/language-provider";
import { AddressField, followsRules } from "./address-field";

const NETWORK_ERROR = "Could not reach the server. Check your connection and try again.";

export function AddressForm({ currentAddress }: { currentAddress: string }) {
  const router = useRouter();
  const t = useT();
  const showToast = useToast();
  const [name, setName] = useState("");
  const [understood, setUnderstood] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const ready = understood && followsRules(name);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const result = await createAbhaAddress({ name: name });
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      showToast("Your new ABHA address is {address}.", { address: result.data.abhaAddress });
      setName("");
      setUnderstood(false);
      router.refresh();
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <dl className="summary">
        <dt>{t("Current address")}</dt>
        <dd>{currentAddress}</dd>
      </dl>

      <AddressField label="New ABHA address" name={name} onChange={setName} />

      <label className="check-row">
        <input type="checkbox" checked={understood} onChange={(event) => setUnderstood(event.target.checked)} />
        {t("I understand that my current address will stop working.")}
      </label>

      {error && (
        <p className="error" role="alert">
          {t(error)}
        </p>
      )}

      <div className="form-actions">
        <button className="btn btn-accent btn-large" type="submit" disabled={busy || !ready}>
          {busy ? t("Saving…") : t("Change address")}
        </button>
      </div>
    </form>
  );
}
