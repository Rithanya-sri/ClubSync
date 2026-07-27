"use client";
import { useState, useEffect, createContext, useContext, useCallback } from "react";

type Toast = { id: number; message: string; type: "success" | "error" | "info" };
type ToastContextType = { addToast: (msg: string, type?: Toast["type"]) => void };

const ToastContext = createContext<ToastContextType>({ addToast: () => {} });
export const useToast = () => useContext(ToastContext);

let _addToast: ((msg: string, type?: Toast["type"]) => void) | null = null;
export function toast(msg: string, type: Toast["type"] = "success") {
  _addToast?.(msg, type);
}

export default function ToastProvider() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  useEffect(() => { _addToast = addToast; return () => { _addToast = null; }; }, [addToast]);

  const icons = { success: "✅", error: "❌", info: "ℹ️" };

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          {icons[t.type]} {t.message}
        </div>
      ))}
    </div>
  );
}
