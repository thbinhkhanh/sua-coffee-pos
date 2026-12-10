
import {
  Banknote,
  Clock3,
  Calculator,
  LockKeyhole,
  Play,
} from 'lucide-react';

import { formatVND } from '../../../utils/formatters';
import MoneyInput from '../components/MoneyInput';
import { getNumber } from '../utils/reportHelpers';

// ĐỊNH DẠNG MÃ CA ĐỂ HIỂN THỊ
const formatShiftId = (id) => {
  if (!id) return '';

  // Mã cũ: CA-1796873766430-202
  const oldMatch = String(id).match(/^CA-(\d{13})-\d+$/);

  if (oldMatch) {
    const date = new Date(Number(oldMatch[1]));

    if (!Number.isNaN(date.getTime())) {
      const pad = (n) => String(n).padStart(2, '0');

      const day = pad(date.getDate());
      const month = pad(date.getMonth() + 1);
      const year = date.getFullYear();

      const hours = pad(date.getHours());
      const minutes = pad(date.getMinutes());
      const seconds = pad(date.getSeconds());

      return `CA-${day}${month}${year}-${hours}${minutes}${seconds}`;
    }
  }

  // Mã mới: CA-DDMMYYYY-HHMMSS
  const newMatch = String(id).match(
    /^CA-(\d{2})(\d{2})(\d{4})-(\d{2})(\d{2})(\d{2})$/
  );

  if (newMatch) {
    return `CA-${newMatch[1]}/${newMatch[2]}/${newMatch[3]} ${newMatch[4]}:${newMatch[5]}:${newMatch[6]}`;
  }

  return id;
};

export default function ShiftClosingPage({ s }) {
  const m = s.shiftMetrics || s.metrics || {};

  const cashDiff =
    getNumber(s.actualCashCounted) -
    getNumber(m.expectedCashInDrawer);

  const handleOpeningCashChange = (value) =>
    s.setOpeningCash(Math.max(0, Number(value) || 0));

  return (
    <div className="w-full min-w-0 space-y-4">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
            <Calculator size={20} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800">
              Chốt ca & kiểm kê két tiền
            </h2>
            <p className="text-xs text-slate-500">
              Kiểm tra tiền mặt trước khi đóng ca
            </p>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
          {s.shiftLoading ? (
            <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-500">
              Đang tải dữ liệu ca...
            </span>
          ) : s.shiftClosed ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
              <LockKeyhole size={13} />
              Ca đã chốt
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 font-semibold text-[#1766b1]">
              <Clock3 size={13} />
              Ca đang hoạt động
            </span>
          )}

          {s.shiftId && (
            <span className="text-slate-500">
              Mã ca:{' '}
              <b className="text-slate-700">
                {formatShiftId(s.shiftId)}
              </b>
            </span>
          )}
        </div>

        <div className="mb-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
          Tiền dự kiến = Tiền đầu ca + Thu tiền mặt − Hoàn tiền mặt − Chi trả
          nhà cung cấp từ két ca
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-600">
            Tiền đầu ca (VNĐ)
            <MoneyInput
              value={s.openingCash}
              onChange={handleOpeningCashChange}
              disabled={s.shiftClosed || s.shiftLoading}
            />
          </label>

          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Thu tiền mặt</p>
            <p className="mt-1 text-base font-bold">
              {formatVND(m.cashSales)}
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Chi từ két ca</p>
            <p className="mt-1 text-base font-bold">
              {formatVND(
                getNumber(m.cashCustomerRefunds) +
                  getNumber(m.cashPaidToSuppliersFromShift)
              )}
            </p>
          </div>

          <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
            <p className="text-xs font-medium text-[#1766b1]">
              Tiền mặt dự kiến trong két
            </p>
            <p className="mt-1 text-lg font-bold text-[#1766b1]">
              {formatVND(m.expectedCashInDrawer)}
            </p>
          </div>
        </div>

        {!s.shiftClosed ? (
          <>
            <div className="mt-4 grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <label className="text-sm font-semibold text-slate-600">
                Tiền mặt thực đếm được (VNĐ)
                <MoneyInput
                  value={s.actualCashCounted}
                  onChange={s.setActualCashCounted}
                  placeholder="Nhập số tiền kiểm đếm"
                  disabled={s.shiftLoading}
                />
              </label>

              <button
                onClick={s.closeShift}
                disabled={s.shiftLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1766b1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#125493] disabled:opacity-50"
              >
                <LockKeyhole size={16} />
                Xác nhận chốt ca
              </button>
            </div>

            {s.actualCashCounted !== '' && (
              <div
                className={`mt-3 rounded-lg border p-3 text-sm font-semibold ${
                  cashDiff === 0
                    ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                    : cashDiff > 0
                      ? 'border-sky-100 bg-sky-50 text-sky-700'
                      : 'border-rose-100 bg-rose-50 text-rose-700'
                }`}
              >
                Chênh lệch kiểm kê: {cashDiff > 0 ? '+' : ''}
                {formatVND(cashDiff)}{' '}
                {cashDiff === 0
                  ? '(Khớp tiền)'
                  : cashDiff > 0
                    ? '(Thừa tiền)'
                    : '(Thiếu tiền)'}
              </div>
            )}
          </>
        ) : (
          <div className="mt-4 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
            Ca đã được chốt và lưu vào lịch sử. Không thể ghi thêm hóa đơn vào
            ca này.
          </div>
        )}
      </section>

      {s.shiftClosed && !s.shiftLoading && (
        <section className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
          <div className="mb-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <Play size={17} className="text-[#1766b1]" />
              Bắt đầu ca mới
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Nhập số tiền thực tế để làm tiền đầu ca tiếp theo.
            </p>
          </div>

          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <label className="text-sm font-semibold text-slate-600">
              Tiền mặt đầu ca mới (VNĐ)
              <MoneyInput
                value={s.newShiftOpeningCash}
                onChange={s.setNewShiftOpeningCash}
                placeholder="Nhập tiền đầu ca mới"
              />
            </label>

            <button
              onClick={s.startNewShift}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1766b1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#125493]"
            >
              <Play size={16} />
              Bắt đầu ca mới
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
