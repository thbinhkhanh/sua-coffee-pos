
import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export default function ConfirmDeleteDialog({
  open,
  title = 'Xác nhận xóa',
  description = 'Bạn có chắc chắn muốn xóa dữ liệu này không?',
  itemName = '',
  onClose,
  onConfirm,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[2px]">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start gap-3 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-slate-800">
              {title}
            </h3>

            <p className="mt-1.5 text-sm leading-6 text-slate-500">
              {description}
            </p>

            {itemName && (
              <div className="mt-3 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2">
                <p className="break-words text-sm font-semibold text-rose-700">
                  {itemName}
                </p>
              </div>
            )}

            <p className="mt-2 text-xs text-slate-400">
              Thao tác này không thể hoàn tác.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            title="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-2 border-t border-slate-100 bg-slate-50/70 p-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Hủy
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-rose-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            <Trash2 size={16} />
            Xác nhận xóa
          </button>
        </div>
      </div>
    </div>
  );
}
