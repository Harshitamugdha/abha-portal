import { T } from "@/i18n/t";

export function LoadingCards() {
  return (
    <div role="status">
      <span className="sr-only">
        <T>Loading…</T>
      </span>
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
    </div>
  );
}
