import type { ReactNode } from "react";
import { T } from "@/i18n/t";

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="card text-center py-8">
      <p className="muted"><T>{message}</T></p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
