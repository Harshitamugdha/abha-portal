"use client";

import { Icon } from "@/components/ui/icon";
import { T } from "@/i18n/t";

type FileViewerProps = {
  fileId: string;
  title?: string;
  onClose?: () => void;
};

export default function FileViewer({
  fileId,
  title = "Medical document",
  onClose,
}: FileViewerProps) {
  const fileUrl = `/api/v1/files/${encodeURIComponent(fileId)}`;

  return (
    <div className="mt-3 p-3 bg-(--panel) border border-(--border) rounded-xl">
      <div
        className="row mb-2"
        style={{
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "8px",
        }}
      >
        <div className="row" style={{ gap: "6px", alignItems: "center" }}>
          <span className="font-semibold text-sm">{title}</span>
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="accent-link icon-link"
          >
            <Icon name="external" size={18} />
            <T>Open in new tab</T>
          </a>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary btn-small"
          >
            <Icon name="close" size={18} />
            <T>Close</T>
          </button>
        )}
      </div>

      <div
        className="w-full bg-white border border-(--border) rounded overflow-hidden"
        style={{ height: "480px" }}
      >
        <iframe
          src={fileUrl}
          title={title}
          className="w-full h-full border-0"
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
}
