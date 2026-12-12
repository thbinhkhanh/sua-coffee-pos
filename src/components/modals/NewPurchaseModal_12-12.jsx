import React, { useEffect } from 'react';
import Modal from './Modal';
import {
  Plus,
  Trash2,
  Package,
  Wallet,
  FileText,
} from 'lucide-react';
import { formatVND } from '../../utils/formatters';

const inputClass =
  'mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-normal text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:ring-1 focus:ring-blue-100';

const labelClass =
  'block text-sm font-semibold text-slate-600';

// ==========================================
// ĐỊNH DẠNG SỐ CÓ DẤU NGĂN CÁCH HÀNG NGHÌN
// ==========================================
const formatNumber = (value) => {
  if (value === '' || value === null || value === undefined) {
    return '';
  }

  const number = Number(value);

  if (!Number.isFinite(number)) return '';

  return number.toLocaleString('vi-VN');
};

// ==========================================
// CHUẨN HÓA SỐ NHẬP
// 020 -> 20
// 005 -> 5
// ==========================================
const normalizeNumberInput = (value) => {
  const digits = String(value).replace(/\D/g, '');

  if (!digits) return '';

  return digits.replace(/^0+(?=\d)/, '');
};

// ==========================================
// INPUT SỐ CÓ ĐỊNH DẠNG HÀNG NGHÌN
// ==========================================
function NumberInput({
  value,
  onChange,
  className = '',
  placeholder = '0',
  ...props
}) {
  return (
    <input
      {...props}
      type="text"
      inputMode="numeric"
      value={formatNumber(value)}
      onChange={(e) => {
        const normalized = normalizeNumberInput(e.target.value);

        onChange(normalized);
      }}
      placeholder={placeholder}
      className={`${inputClass} ${className}`}
    />
  );
}

export default function NewPurchaseModal({ s }) {
  const suppliers = Array.isArray(s.suppliers)
    ? s.suppliers
    : [];

  const ingredients = Array.isArray(s.INGREDIENTS)
    ? s.INGREDIENTS.filter(
        (item) => item.active !== false
      )
    : [];

  const poItems = Array.isArray(s.newPOItems)
    ? s.newPOItems
    : [];

  const notify = (message, type = 'error') => {
    if (typeof s.showToast === 'function') {
      s.showToast(message, type);
      return;
    }

    window.alert(message);
  };

  // ==========================================
  // ĐỒNG BỘ NHÀ CUNG CẤP
  // ==========================================
  useEffect(() => {
    if (!s.isNewPOOpen || !suppliers.length) return;

    const currentSupplier = suppliers.find(
      (item) =>
        String(item.id) === String(s.newPOSupplier || '')
    );

    if (currentSupplier) return;

    const firstSupplier = suppliers.find(
      (item) => item.active !== false
    );

    s.setNewPOSupplier(
      firstSupplier ? String(firstSupplier.id) : ''
    );
  }, [
    s.isNewPOOpen,
    s.newPOSupplier,
    suppliers,
    s.setNewPOSupplier,
  ]);

  if (!s.isNewPOOpen) return null;

  // ==========================================
  // TÍNH TỔNG TIỀN
  // ==========================================
  const total = poItems.reduce(
    (sum, item) =>
      sum +
      (Number(item.qty) || 0) *
        (Number(item.unitPrice) || 0),
    0
  );

  // ==========================================
  // XÓA DÒNG NGUYÊN LIỆU
  // ==========================================
  const handleRemoveRow = (index) => {
    if (poItems.length <= 1) {
      s.updatePORow(index, 'ingredientId', '');
      s.updatePORow(index, 'qty', 0);
      s.updatePORow(index, 'unitPrice', 0);
      return;
    }

    if (typeof s.removePORow === 'function') {
      s.removePORow(index);
      return;
    }

    console.warn(
      'Chưa truyền removePORow từ useCoffeeShop.js'
    );
  };

  // ==========================================
  // KIỂM TRA & TẠO PHIẾU NHẬP TỨC THÌ
  // ==========================================
  const handleCreatePO = () => {
    const validItems = poItems.filter(
      (item) =>
        String(item.ingredientId || '').trim() &&
        Number(item.qty) > 0
    );

    if (!validItems.length) {
      notify(
        'Vui lòng chọn nguyên liệu và nhập số lượng lớn hơn 0!',
        'error'
      );
      return;
    }

    const invalidPrice = validItems.some(
      (item) =>
        !Number.isFinite(Number(item.unitPrice)) ||
        Number(item.unitPrice) < 0
    );

    if (invalidPrice) {
      notify('Vui lòng kiểm tra đơn giá nhập!', 'error');
      return;
    }

    const pay = Math.max(0, Number(s.newPOPayNow) || 0);
    const fromShiftCash =
      pay > 0 &&
      s.newPOPayMethod === 'cash' &&
      s.newPOFromShiftCash;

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

    // Đóng modal ngay và gọi handler lưu (ghi Firestore chạy nền)
    s.setIsNewPOOpen(false);
    s.handleCreatePO?.();
  };

  return (
    <Modal
      title="Tạo phiếu nhập hàng mới"
      onClose={() => s.setIsNewPOOpen(false)}
      width="max-w-3xl"
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => s.setIsNewPOOpen(false)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            Hủy
          </button>

          <button
            type="button"
            onClick={handleCreatePO}
            disabled={!s.newPOSupplier || !suppliers.length}
            className="flex items-center gap-2 rounded-lg bg-[#1766b1] px-5 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#125493] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Package size={16} />
            Lưu phiếu nhập
          </button>
        </div>
      }
    >
      <div className="space-y-2.5">

        {/* NHÀ CUNG CẤP */}
        <section className="rounded-xl border border-slate-200 bg-white p-2.5">
          <label className={labelClass}>
            Đại lý / Nhà cung cấp

            <select
              value={s.newPOSupplier || ''}
              onChange={(e) =>
                s.setNewPOSupplier(e.target.value)
              }
              className={inputClass}
            >
              <option value="">
                Chọn nhà cung cấp
              </option>

              {suppliers
                .filter(
                  (item) => item.active !== false
                )
                .map((item) => (
                  <option
                    key={item.id}
                    value={String(item.id)}
                  >
                    {item.name}
                  </option>
                ))}
            </select>
          </label>
        </section>

        {/* DANH SÁCH NGUYÊN LIỆU */}
        <section className="rounded-xl border border-slate-200 bg-white p-2.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                <Package size={17} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800">
                  Danh sách nguyên liệu
                </p>

                <p className="text-xs text-slate-400">
                  {poItems.length} dòng nguyên liệu
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={s.addPORow}
              className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1766b1] transition hover:bg-blue-100"
            >
              <Plus size={15} />
              Thêm dòng
            </button>
          </div>

          <div className="space-y-1.5">
            {poItems.map((row, index) => (
              <div
                key={index}
                className="grid grid-cols-1 items-end gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-2 sm:grid-cols-[minmax(0,1fr)_100px_150px_34px]"
              >
                {/* NGUYÊN LIỆU */}
                <label className={labelClass}>
                  Nguyên liệu

                  <select
                    value={row.ingredientId || ''}
                    onChange={(e) =>
                      s.updatePORow(
                        index,
                        'ingredientId',
                        e.target.value
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">
                      Chọn nguyên liệu
                    </option>

                    {ingredients.map((item) => (
                      <option
                        key={item.id}
                        value={String(item.id)}
                      >
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>

                {/* SỐ LƯỢNG */}
                <label className={labelClass}>
                  Số lượng

                  <NumberInput
                    min="0"
                    value={row.qty ?? ''}
                    onChange={(value) =>
                      s.updatePORow(
                        index,
                        'qty',
                        value
                      )
                    }
                    placeholder="0"
                  />
                </label>

                {/* ĐƠN GIÁ */}
                <label className={labelClass}>
                  Đơn giá (VNĐ)

                  <NumberInput
                    min="0"
                    value={row.unitPrice ?? ''}
                    onChange={(value) =>
                      s.updatePORow(
                        index,
                        'unitPrice',
                        value
                      )
                    }
                    placeholder="0"
                  />
                </label>

                {/* XÓA DÒNG */}
                <button
                  type="button"
                  onClick={() => handleRemoveRow(index)}
                  className="flex h-8 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50 hover:text-rose-700"
                  title="Xóa dòng nguyên liệu"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* TỔNG TIỀN */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-2">
          <div>
            <p className="text-sm font-semibold text-slate-600">
              Tổng tiền nhập
            </p>

            <p className="text-xs text-slate-400">
              Giá trị phiếu nhập hàng
            </p>
          </div>

          <p className="text-xl font-bold tabular-nums text-[#1766b1]">
            {formatVND(total)}
          </p>
        </div>

        {/* GHI CHÚ */}
        <section>
          <label className={labelClass}>
            <span className="flex items-center gap-1.5">
              <FileText size={14} />
              Ghi chú
            </span>

            <input
              value={s.newPONote || ''}
              onChange={(e) =>
                s.setNewPONote(e.target.value)
              }
              placeholder="Ghi chú phiếu nhập..."
              className={inputClass}
            />
          </label>
        </section>

        {/* THANH TOÁN */}
        <section className="rounded-xl border border-slate-200 p-2.5">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Wallet size={17} />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-800">
                Thanh toán ngay
              </p>

              <p className="text-xs text-slate-400">
                Không bắt buộc
              </p>
            </div>
          </div>

          <label className={labelClass}>
            Số tiền thanh toán (VNĐ)

            <NumberInput
              min="0"
              value={s.newPOPayNow ?? 0}
              onChange={(value) =>
                s.setNewPOPayNow(value)
              }
              placeholder="0"
            />
          </label>

          <div className="mt-2 grid grid-cols-1 items-end gap-2 sm:grid-cols-2">
            <label className={labelClass}>
              Hình thức

              <select
                value={s.newPOPayMethod}
                onChange={(e) =>
                  s.setNewPOPayMethod(e.target.value)
                }
                className={inputClass}
              >
                <option value="bank_transfer">
                  Chuyển khoản
                </option>

                <option value="cash">
                  Tiền mặt
                </option>
              </select>
            </label>

            <label className="flex min-h-[34px] items-center gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-600">
              <input
                type="checkbox"
                checked={Boolean(s.newPOFromShiftCash)}
                onChange={(e) =>
                  s.setNewPOFromShiftCash(e.target.checked)
                }
                disabled={s.newPOPayMethod !== 'cash'}
                className="h-4 w-4 accent-[#1766b1]"
              />

              Trừ tiền từ két ca
            </label>
          </div>
        </section>
      </div>
    </Modal>
  );
}