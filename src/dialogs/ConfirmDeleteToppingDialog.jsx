
import React from 'react';
import { Trash2, X } from 'lucide-react';

export default function ConfirmDeleteToppingDialog({
  open,
  topping,
  loading = false,
  onCancel,
  onConfirm,
}) {
  if (!open || !topping) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-bold text-slate-800">
            Xác nhận xóa topping
          </h3>

          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nội dung */}
        <div className="px-5 py-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <Trash2 size={26} className="text-red-500" />
          </div>

          <p className="text-sm leading-relaxed text-slate-600">
            Bạn có chắc chắn muốn xóa topping
          </p>

          <p className="mt-1 text-base font-bold text-slate-800">
            "{topping.name}"
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Topping sẽ không còn xuất hiện trong danh sách lựa chọn.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Đang xóa...' : 'Xác nhận xóa'}
          </button>
        </div>

      </div>
    </div>
  );
}
