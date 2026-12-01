import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { T } from "@/i18n/t";

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <Icon name="empty" size={40} />
      <p><T>{message}</T></p>
      {action}
    </div>
  );
}
