"use client";

import { useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import type { Product } from "@/types";

interface DeleteModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirm: (id: number) => Promise<void>;
}

export function DeleteModal({
  product,
  onClose,
  onConfirm,
}: DeleteModalProps) {
  const [deleting, setDeleting] = useState(false);

  if (!product) return null;

  async function handleConfirm() {
    if (!product) return;
    setDeleting(true);
    try {
      await onConfirm(product.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-200">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-950">
              Eliminar producto
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              ¿Confirmas eliminar{" "}
              <span className="font-semibold text-slate-900">
                {product.name}
              </span>{" "}
              (<span className="font-mono text-xs">{product.sku}</span>)? Esta
              acción eliminará el registro de forma permanente.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={deleting}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
            Eliminar producto
          </button>
        </div>
      </div>
    </div>
  );
}
