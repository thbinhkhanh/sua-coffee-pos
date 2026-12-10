import React from 'react';
import Modal from './Modal';
import { formatVND } from '../../utils/formatters';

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
  const sup = suppliers.find(
    (x) => String(x.id) === String(s.payingSupplierId)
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
        <>
          <button
            type="button"
            onClick={() => s.setPayingSupplierId(null)}
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Hủy
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Xác nhận thanh toán
          </button>
        </>
      }
    >
      <div className="space-y-3">
        {/* THÔNG TIN ĐẠI LÝ */}
        <div className="rounded-xl bg-stone-50 p-3">
          <b>{sup?.name}</b>

          <p className="mt-1 text-xs text-stone-500">
            {sup?.phone} • {sup?.bank}
          </p>

          <p className="mt-2 text-sm">
            Công nợ hiện tại:{' '}
            <b className="text-rose-600">
              {formatVND(Math.max(0, sup?.debtBalance || 0))}
            </b>
          </p>
        </div>

        {/* SỐ TIỀN THANH TOÁN */}
        <label className="block text-sm font-semibold">
          Số tiền thanh toán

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
            className="mt-1 w-full rounded-lg border p-2"
          />
        </label>

        {/* HÌNH THỨC THANH TOÁN */}
        <label className="block text-sm font-semibold">
          Hình thức thanh toán

          <select
            value={s.paySupplierMethod}
            onChange={(e) => s.setPaySupplierMethod(e.target.value)}
            className="mt-1 w-full rounded-lg border p-2 font-normal"
          >
            <option value="bank_transfer">Chuyển khoản</option>
            <option value="cash">Tiền mặt</option>
          </select>
        </label>

        {/* CHI TỪ KÉT TIỀN MẶT */}
        {s.paySupplierMethod === 'cash' && (
          <label className="flex items-center gap-2 rounded-lg bg-stone-50 p-3 text-sm">
            <input
              type="checkbox"
              checked={Boolean(s.paySupplierFromShift)}
              onChange={(e) =>
                s.setPaySupplierFromShift(e.target.checked)
              }
            />
            Chi từ két tiền mặt của ca
          </label>
        )}

        {/* GHI CHÚ */}
        <label className="block text-sm font-semibold">
          Ghi chú

          <input
            value={s.paySupplierNote || ''}
            onChange={(e) => s.setPaySupplierNote(e.target.value)}
            className="mt-1 w-full rounded-lg border p-2 font-normal"
          />
        </label>
      </div>
    </Modal>
  );
}