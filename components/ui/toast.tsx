"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

let listeners: ((t: ToastItem) => void)[] = [];

export function toast(message: string, type: ToastType = "success") {
  const t: ToastItem = { id: Date.now() + Math.random(), message, type };
  listeners.forEach((l) => l(t));
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const listener = (t: ToastItem) => {
      setToasts((prev) => [...prev, t]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== t.id));
      }, 3000);
    };
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  const remove = (id: number) =>
    setToasts((p) => p.filter((x) => x.id !== id));

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((t) => {
        const Icon =
          t.type === "success"
            ? CheckCircle2
            : t.type === "error"
            ? AlertCircle
            : Info;
        const color =
          t.type === "success"
            ? "#4ADE80"
            : t.type === "error"
            ? "#F87171"
            : "#60A5FA";

        return (
          <div
            key={t.id}
            className="flex min-w-[240px] items-center gap-2 rounded-lg border border-[#2F4334] bg-[#1E2D22] px-4 py-3 text-sm text-white shadow-xl"
          >
            <Icon size={16} style={{ color }} />
            <span className="flex-1">{t.message}</span>
            <button
              onClick={() => remove(t.id)}
              className="text-white/60 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}