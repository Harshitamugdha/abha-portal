"use client";

import { useRouter } from "next/navigation";
import { T } from "@/i18n/t";

export function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button type="button" className="btn btn-secondary" onClick={logout}>
      <T>Log out</T>
    </button>
  );
}
