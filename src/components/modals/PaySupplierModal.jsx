import React from 'react';
import Modal from './Modal';
import { formatVND } from '../../utils/formatters';

import {
  Banknote,
  CreditCard,
  ArrowLeftRight,
  Check,
} from 'lucide-react';

// Định dạng số có dấu phân cách hàng nghìn
const formatNumber = (value) => {
  const number = String(value || '').replace(/\D/g, '');

  if (!number) return '';

  return Number(number).toLocaleString('vi-VN');
};

// Loại bỏ dấu phân cách trước khi lưu state
const parseNumber = (value) => {
  return value.replace(/\D/g, '');
};

export default function PaySupplierModal({ s }) {
  if (!s.payingSupplierId) return null;

  const suppliers = Array.isArray(s.suppliers) ? s.suppliers : [];
    const supplierSummaries = Array.isArray(s.supplierSummaries)
    ? s.supplierSummaries
    : [];

    const sup = suppliers.find(
    (x) => String(x.id) === String(s.payingSupplierId)
    );

    const summary = supplierSummaries.find(
    (x) => String(x.id) === String(s.payingSupplierId)
    );

    const currentDebt = Math.max(
    0,
    Number(summary?.debtBalance) || 0
    );

  const notify = (message, type = 'error') => {
    if (typeof s.showToast === 'function') {
      s.showToast(message, type);
      return;
    }

    window.alert(message);
  };

  const handleConfirm = () => {
    if (!sup) {
      notify('Không tìm thấy thông tin đại lý!', 'error');
      return;
    }

    const amount = Number(s.paySupplierAmount) || 0;

    if (amount <= 0) {
      notify('Vui lòng nhập số tiền thanh toán lớn hơn 0!', 'error');
      return;
    }

    const fromShiftCash =
      s.paySupplierMethod === 'cash' &&
      Boolean(s.paySupplierFromShift);

    if (
      fromShiftCash &&
      (s.shiftLoading || s.shiftClosed || !s.shiftId)
    ) {
      notify(
        'Ca làm việc đã chốt hoặc chưa sẵn sàng. Không thể chi tiền từ két ca!',
        'error'
      );
      return;
    }

    // Đóng modal ngay và chạy xử lý lưu (ghi Firestore chạy nền)
    s.setPayingSupplierId(null);
    s.handleConfirmPaySupplier?.();
  };

  
return (
  <Modal
    title="Thanh toán công nợ đại lý"
    onClose={() => s.setPayingSupplierId(null)}
    footer={
      <div className="flex w-full items-center gap-2">
        <button
          type="button"
          onClick={() => s.setPayingSupplierId(null)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          Hủy
        </button>

        <button
          type="button"
          onClick={handleConfirm}
          className="flex h-10 flex-1 items-center justify-center rounded-xl bg-[#1766b1] px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#125494] active:scale-[0.99]"
        >
          Xác nhận thanh toán
        </button>
      </div>
    }
  >
    <div className="space-y-2.5">

      {/* CÔNG NỢ HIỆN TẠI */}
      <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-sky-50 px-3.5 py-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Công nợ hiện tại
          </p>

          <p className="mt-0.5 text-2xl font-bold tabular-nums text-rose-600">
            {formatVND(currentDebt)}
          </p>
        </div>

        <span className="rounded-lg border border-blue-100 bg-white px-2.5 py-1 text-xs font-semibold text-[#1766b1]">
          VND
        </span>
      </div>

      {/* THÔNG TIN NHÀ CUNG CẤP */}
      <section className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Đại lý / Nhà cung cấp
        </p>

        <p className="mt-1 text-sm font-semibold text-slate-800">
          {sup?.name}
        </p>

        {(sup?.phone || sup?.bank) && (
          <p className="mt-1 text-xs text-slate-500">
            {sup?.phone}
            {sup?.phone && sup?.bank && ' • '}
            {sup?.bank}
          </p>
        )}
      </section>

      {/* SỐ TIỀN THANH TOÁN */}
      <section className="rounded-xl border border-slate-200 bg-white p-3">
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Số tiền thanh toán
          </span>

          <div className="relative mt-1.5">
            <input
              type="text"
              inputMode="numeric"
              placeholder="Nhập số tiền"
              value={formatNumber(s.paySupplierAmount)}
              onChange={(e) => {
                s.setPaySupplierAmount(
                  parseNumber(e.target.value)
                );
              }}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 pr-12 text-lg font-bold tabular-nums text-slate-800 outline-none transition focus:border-[#1766b1] focus:bg-white focus:ring-2 focus:ring-blue-100"
            />

            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
              VND
            </span>
          </div>
        </label>

        <button
          type="button"
          onClick={() => s.setPaySupplierAmount(currentDebt)}
          className="mt-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1766b1] transition hover:bg-blue-100"
        >
          Thanh toán toàn bộ công nợ
        </button>
      </section>

      {/* HÌNH THỨC THANH TOÁN */}
        <section className="rounded-xl border border-slate-200/70 bg-white p-2.5 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Hình thức thanh toán
            </span>

            <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-[#1766b1]">
            Chọn 1
            </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
            {[
            {
                id: 'cash',
                label: 'Tiền mặt',
                short: 'Trả trực tiếp',
                Icon: Banknote,
            },
            {
                id: 'bank_transfer',
                label: 'Chuyển khoản',
                short: 'QR / Ngân hàng',
                Icon: CreditCard,
            },
            {
                id: 'mixed',
                label: 'Kết hợp',
                short: 'Tiền mặt + CK',
                Icon: ArrowLeftRight,
            },
            ].map(({ id, label, short, Icon }) => {
            const active = s.paySupplierMethod === id;

            return (
                <button
                key={id}
                type="button"
                onClick={() => s.setPaySupplierMethod(id)}
                className={`relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-2.5 text-center transition active:scale-[0.98] ${
                    active
                    ? 'border-[#1766b1] bg-blue-50 text-[#1766b1] shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-slate-50'
                }`}
                >
                {active && (
                    <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#1766b1] text-white">
                    <Check size={10} strokeWidth={3} />
                    </span>
                )}

                <Icon size={19} />

                <span className="text-xs font-semibold leading-tight">
                    {label}
                </span>

                <span
                    className={`text-[10px] leading-tight ${
                    active ? 'text-blue-600' : 'text-slate-400'
                    }`}
                >
                    {short}
                </span>
                </button>
            );
            })}
        </div>
        </section>

      {/* CHI TỪ KÉT CA */}
      {s.paySupplierMethod === 'cash' && (
        <section className="rounded-xl border border-slate-200 bg-white p-3">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={Boolean(s.paySupplierFromShift)}
              onChange={(e) =>
                s.setPaySupplierFromShift(e.target.checked)
              }
              className="h-4 w-4 rounded accent-[#1766b1]"
            />

            <span className="text-sm font-medium text-slate-700">
              Chi từ két tiền mặt của ca
            </span>
          </label>

          <p className="ml-7 mt-1 text-[10px] text-slate-400">
            Ghi nhận khoản chi vào quỹ tiền mặt của ca làm việc.
          </p>
        </section>
      )}

      {/* GHI CHÚ */}
      <section className="rounded-xl border border-slate-200 bg-white p-3">
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Ghi chú
          </span>

          <input
            value={s.paySupplierNote || ''}
            onChange={(e) =>
              s.setPaySupplierNote(e.target.value)
            }
            placeholder="Nhập nội dung thanh toán..."
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-normal text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </label>
      </section>
    </div>
  </Modal>
);

}