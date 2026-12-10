
import React from 'react';
import {
  RotateCcw,
  Package,
  Banknote,
  ArrowLeftRight,
  FileText,
  AlertCircle,
  Minus,
  Plus,
} from 'lucide-react';

import Modal from './Modal';
import { formatVND } from '../../utils/formatters';

const RETURN_REASONS = [
  'Khách đổi ý, không muốn mua nữa',
  'Khách đặt nhầm món',
  'Pha chế sai yêu cầu',
  'Sai kích cỡ / Size',
  'Sai topping',
  'Đồ uống bị đổ, hư hỏng',
  'Khách phản ánh về sản phẩm',
  'Khác',
];

export default function CustomerReturnModal({ s }) {
  const o = s.returningOrder;
  if (!o) return null;

  const total = o.items.reduce((sum, i) => {
    const remaining = i.qty - (i.returnedQty || 0);
    const qty = Math.min(
      Number(s.returnQuantities[i.id]) || 0,
      remaining
    );
    return sum + qty * i.unitPrice;
  }, 0);

  const totalReturnQty = o.items.reduce((sum, i) => {
    const remaining = i.qty - (i.returnedQty || 0);
    return sum + Math.min(
      Number(s.returnQuantities[i.id]) || 0,
      remaining
    );
  }, 0);

  const closeModal = () => s.setReturningOrder(null);

  // Chuyển lý do đã lưu thành danh sách để kiểm tra checkbox
  const selectedReasons = (s.returnReason || '')
    .split(' | ')
    .filter(Boolean);

  const handleReasonChange = (reason, checked) => {
    const next = checked
      ? [...selectedReasons, reason]
      : selectedReasons.filter((item) => item !== reason);

    s.setReturnReason(next.join(' | '));
  };

  return (
    <Modal
      title={`Trả hàng / Hoàn tiền — ${o.id}`}
      onClose={closeModal}
      closeOnBackdrop={false}
      footer={
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={closeModal}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Hủy
          </button>

          <button
            onClick={s.handleConfirmCustomerReturn}
            disabled={total <= 0}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1766b1] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123b70] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw size={15} />
            Xác nhận hoàn tiền
          </button>
        </div>
      }
    >
      <div className="space-y-2.5 bg-slate-50/70">

        {/* Thông tin đơn hàng */}
        <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
            <FileText size={16} />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] text-slate-400">
              Đơn hàng cần trả
            </p>
            <p className="truncate text-sm font-bold text-slate-800">
              {o.id}
            </p>
          </div>

          <div className="ml-auto text-right">
            <p className="text-[11px] text-slate-400">Số món</p>
            <p className="text-sm font-semibold text-slate-700">
              {o.items.length} món
            </p>
          </div>
        </div>

        {/* Hướng dẫn */}
        <div className="flex items-center gap-2 rounded-lg border border-amber-100 bg-amber-50/70 px-2.5 py-2">
          <AlertCircle size={14} className="shrink-0 text-amber-600" />
          <p className="text-xs text-slate-600">
            Chọn số lượng trả, không vượt quá số lượng còn được phép hoàn.
          </p>
        </div>

        {/* Sản phẩm */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">
              Sản phẩm trong đơn
            </h3>
            <span className="text-[11px] text-slate-400">
              Chọn số lượng trả
            </span>
          </div>

          <div className="space-y-1.5">
            {o.items.map((i) => {
              const remaining = i.qty - (i.returnedQty || 0);
              const returnQty = Math.min(
                Number(s.returnQuantities[i.id]) || 0,
                remaining
              );

              return (
                <div
                  key={i.id}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <Package size={16} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-800">
                      {i.name} ({i.size})
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Còn được trả: {remaining} · {formatVND(i.unitPrice)}/ly
                    </p>
                  </div>

                  <div className="w-[100px] shrink-0">
                    <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                      <button
                        type="button"
                        disabled={returnQty <= 0}
                        onClick={() =>
                          s.setReturnQuantities((p) => ({
                            ...p,
                            [i.id]: Math.max(0, returnQty - 1),
                          }))
                        }
                        className="flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:bg-white disabled:opacity-30"
                      >
                        <Minus size={12} />
                      </button>

                      <span className="text-xs font-bold text-slate-800">
                        {returnQty}
                      </span>

                      <button
                        type="button"
                        disabled={returnQty >= remaining}
                        onClick={() =>
                          s.setReturnQuantities((p) => ({
                            ...p,
                            [i.id]: Math.min(remaining, returnQty + 1),
                          }))
                        }
                        className="flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:bg-white disabled:opacity-30"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <p className="mt-0.5 text-right text-[11px] font-semibold text-rose-600">
                      {formatVND(returnQty * i.unitPrice)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lý do hoàn trả - chọn nhiều */}
        <div className="rounded-lg border border-slate-200 bg-white p-2.5">
          <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <FileText size={14} className="text-slate-400" />
            Lý do hoàn trả
            <span className="font-normal text-slate-400">
              (Có thể chọn nhiều)
            </span>
          </label>

          <div className="grid grid-cols-2 gap-1.5">
            {RETURN_REASONS.map((reason) => {
              const selected = selectedReasons.includes(reason);

              return (
                <label
                  key={reason}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-2 text-xs transition ${
                    selected
                      ? 'border-[#1766b1] bg-blue-50 text-[#1766b1]'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={(e) =>
                      handleReasonChange(reason, e.target.checked)
                    }
                    className="h-3.5 w-3.5 shrink-0 accent-[#1766b1]"
                  />

                  <span>{reason}</span>
                </label>
              );
            })}
          </div>

          <p className="mt-1.5 text-[10px] text-slate-400">
            Đã chọn: {selectedReasons.length} lý do
          </p>
        </div>

        {/* Hình thức hoàn tiền */}
        <div className="rounded-lg border border-slate-200 bg-white p-2.5">
          <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Banknote size={14} className="text-slate-400" />
            Hình thức hoàn tiền
          </h3>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => s.setReturnMethod('cash')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-medium ${
                s.returnMethod === 'cash'
                  ? 'border-[#1766b1] bg-blue-50 text-[#1766b1]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Banknote size={14} />
              Tiền mặt
            </button>

            <button
              type="button"
              onClick={() => s.setReturnMethod('transfer')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-medium ${
                s.returnMethod === 'transfer'
                  ? 'border-[#1766b1] bg-blue-50 text-[#1766b1]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ArrowLeftRight size={14} />
              Chuyển khoản
            </button>
          </div>
        </div>

        {/* Tổng tiền */}
        <div className="flex items-center justify-between rounded-lg border border-rose-100 bg-rose-50/70 px-3 py-2.5">
          <div>
            <p className="text-[11px] font-medium text-rose-600">
              Tổng số lượng trả
            </p>
            <p className="text-sm font-bold text-slate-700">
              {totalReturnQty} sản phẩm
            </p>
          </div>

          <div className="text-right">
            <p className="text-[11px] font-medium text-rose-600">
              Tiền cần hoàn
            </p>
            <p className="text-lg font-bold text-rose-700">
              {formatVND(total)}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
