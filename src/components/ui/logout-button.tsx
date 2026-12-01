"use client";

import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { T } from "@/i18n/t";

export function LogoutButton() {
  const router = useRouter();
  const showToast = useToast();

  async function logout() {
    const response = await fetch("/api/v1/auth/logout", { method: "POST" });
    if (response.ok) {
      showToast("You are logged out.");
    }
    router.push("/");
    router.refresh();
  }

  return (
    <button type="button" className="btn btn-secondary" onClick={logout}>
      <T>Log out</T>
    </button>
  );
}
