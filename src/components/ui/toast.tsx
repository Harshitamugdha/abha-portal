"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { useT } from "@/i18n/language-provider";
import type { Values } from "@/i18n/translate";

const SHOW_FOR_MS = 6000;
const MOST_AT_ONCE = 3;

type Toast = {
  id: number;
  message: string;
  values?: Values;
};

type ShowToast = (message: string, values?: Values) => void;

const ToastContext = createContext<ShowToast>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const showToast = useCallback((message: string, values?: Values) => {
    const toast = { id: nextId.current, message: message, values: values };
    nextId.current = nextId.current + 1;
    setToasts((current) => [...current, toast].slice(-MOST_AT_ONCE));
  }, []);

  const closeToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toasts" role="status">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={closeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

type ToastItemProps = {
  toast: Toast;
  onClose: (id: number) => void;
};

function ToastItem({ toast, onClose }: ToastItemProps) {
  const t = useT();
  const id = toast.id;

  useEffect(() => {
    const timer = setTimeout(() => onClose(id), SHOW_FOR_MS);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  return (
    <div className="toast">
      <Icon name="done" size={24} />
      <p>{t(toast.message, toast.values)}</p>
      <button type="button" className="toast-close" aria-label={t("Close message")} onClick={() => onClose(id)}>
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}
