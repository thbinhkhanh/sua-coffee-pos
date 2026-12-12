
import React, { useMemo, useState } from 'react';
import {
  Wallet,
  Banknote,
  ArrowLeftRight,
  Check,
  Plus,
  Minus,
  CreditCard,
  X,
  RotateCcw,
  Utensils,
  ShoppingBag,
} from 'lucide-react';

import { formatVND } from '../../utils/formatters';

const parseNumber = (value) =>
  Number(String(value ?? '').replace(/\D/g, '')) || 0;

const formatNumber = (value) =>
  parseNumber(value).toLocaleString('vi-VN');

const QUICK_DENOMINATIONS = [50000, 100000, 200000, 500000];

function MoneyInput({ value, setter, max, stepSize = 5000 }) {
  const currentNum = parseNumber(value);

  const handleChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    const number = parseNumber(raw);

    setter(String(max !== undefined ? Math.min(number, max) : number));
  };

  const adjust = (amount) => {
    const next = Math.max(0, currentNum + amount);
    setter(String(max !== undefined ? Math.min(next, max) : next));
  };

  return (
    <div className="flex h-11 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 transition focus-within:border-[#1766b1] focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">
      <input
        type="text"
        inputMode="numeric"
        value={value === '' ? '' : formatNumber(value)}
        onChange={handleChange}
        placeholder="0"
        className="w-full min-w-0 bg-transparent px-3 text-base font-extrabold tabular-nums text-slate-900 outline-none placeholder:text-slate-400"
      />

      <div className="flex shrink-0 border-l border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => adjust(-stepSize)}
          className="flex w-10 items-center justify-center text-slate-500 transition hover:bg-slate-100 active:bg-slate-200"
          title={`Giảm ${formatVND(stepSize)}`}
        >
          <Minus size={16} />
        </button>

        <button
          type="button"
          onClick={() => adjust(stepSize)}
          className="flex w-10 items-center justify-center border-l border-slate-200 text-slate-500 transition hover:bg-blue-50 hover:text-[#1766b1] active:bg-blue-100"
          title={`Tăng ${formatVND(stepSize)}`}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}

function QuickCashBar({ total, value, setter, max }) {
  const suggestions = useMemo(() => {
    const baseTotal = Number(total || 0);
    const list = new Set([baseTotal]);

    QUICK_DENOMINATIONS.forEach((denom) => {
      if (denom >= baseTotal) {
        list.add(denom);
      } else {
        const rounded = Math.ceil(baseTotal / denom) * denom;
        list.add(rounded);
        list.add(rounded + denom);
      }
    });

    return Array.from(list)
      .filter((amt) => amt > 0 && (max === undefined || amt <= max))
      .sort((a, b) => a - b)
      .slice(0, 4);
  }, [total, max]);

  const currentNum = parseNumber(value);

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {suggestions.map((amt, idx) => {
        const isExact = idx === 0 && amt === Number(total || 0);
        const active = currentNum === amt;

        return (
          <button
            key={amt}
            type="button"
            onClick={() => setter(String(amt))}
            className={`rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums transition active:scale-95 ${
              active
                ? 'border-[#1766b1] bg-[#1766b1] text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50/70'
            }`}
          >
            {isExact ? `Đủ (${formatNumber(amt)})` : formatNumber(amt)}
          </button>
        );
      })}

      {currentNum > 0 && (
        <button
          type="button"
          onClick={() => setter('0')}
          className="ml-auto flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          title="Đặt lại về 0"
        >
          <RotateCcw size={12} />
          Xóa
        </button>
      )}
    </div>
  );
}

export default function CollectPaymentDialog({
  open = false,
  order = null,
  onClose,
  onConfirm,
  saving = false,
}) {
  const [payMethod, setPayMethod] = useState('cash');
  const [cashGiven, setCashGiven] = useState('');
  const [mixedCash, setMixedCash] = useState('');

  if (!open || !order) return null;

  const items = Array.isArray(order.items) ? order.items : [];

  const orderTotal = items.reduce((sum, item) => {
    const unitPrice = Number(item.unitPrice) || 0;
    const qty = Number(item.qty) || 0;
    return sum + unitPrice * qty;
  }, 0);

  const discount = Number(order.discount) || 0;
  const total = Math.max(0, orderTotal - discount);
  const paidAmount = Number(order.paidAmount) || 0;

  const debtAmount =
    order.debtAmount !== undefined
      ? Math.max(0, Number(order.debtAmount) || 0)
      : Math.max(0, total - paidAmount);

  const collectAmount = debtAmount;

  const cash = parseNumber(cashGiven);
  const mixed = parseNumber(mixedCash);

  const change = Math.max(0, cash - collectAmount);
  const shortage = Math.max(0, collectAmount - cash);
  const transferAmount = Math.max(0, collectAmount - mixed);

  const isTakeaway = order.orderType === 'takeaway';

  const methods = [
    {
      id: 'cash',
      label: 'Tiền mặt',
      short: 'Trả trực tiếp',
      Icon: Banknote,
    },
    {
      id: 'transfer',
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
  ];

  const handleConfirm = () => {
    if (saving || collectAmount <= 0) return;

    let payments = [];

    if (payMethod === 'cash') {
      if (cash < collectAmount) return;

      payments = [{ method: 'cash', amount: collectAmount }];
    } else if (payMethod === 'transfer') {
      payments = [{ method: 'transfer', amount: collectAmount }];
    } else {
      if (mixed <= 0 || mixed >= collectAmount) return;

      payments = [
        { method: 'cash', amount: mixed },
        { method: 'transfer', amount: collectAmount - mixed },
      ];
    }

    onConfirm?.({
      order,
      payments,
      collectedAmount: collectAmount,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[150] flex items-end justify-center bg-slate-900/45 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Thanh toán đơn hàng"
        className="flex h-[95dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-[#f8fafc] shadow-2xl sm:h-[min(86dvh,640px)] sm:max-w-[460px] sm:rounded-2xl"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {/* HEADER */}
        <header className="flex shrink-0 items-center justify-between border-b border-slate-200/70 bg-white px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
              <Wallet size={17} />
            </div>

            <div>
              <h2 className="text-[15px] font-semibold leading-tight text-slate-800">
                Thanh toán đơn hàng
              </h2>
              <p className="text-[11px] text-slate-400">
                Xác nhận thu tiền POS
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Đóng"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-500 transition hover:bg-slate-100 active:scale-95 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </header>

        {/* BODY */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
          {/* KHÁCH CẦN THANH TOÁN */}
          <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-sky-50 px-3.5 py-3 text-slate-800">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Khách cần thanh toán
              </span>

              <p className="mt-0.5 text-2xl font-bold tracking-tight tabular-nums text-red-600">
                {formatVND(collectAmount)}
              </p>
            </div>

            <span className="rounded-lg border border-blue-100 bg-white px-2.5 py-1 text-xs font-semibold text-[#1766b1]">
              VND
            </span>
          </div>

          {/* THÔNG TIN PHỤC VỤ */}
          <section className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                {isTakeaway ? (
                  <ShoppingBag size={17} />
                ) : (
                  <Utensils size={17} />
                )}
              </div>

              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Hình thức phục vụ
                </p>

                <p className="text-sm font-semibold text-slate-700">
                  {isTakeaway ? 'Mang đi' : 'Tại bàn'}
                </p>
              </div>
            </div>

            {!isTakeaway && (
              <div className="rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-1.5 text-sm font-semibold text-[#1766b1]">
                Bàn {order.tableNumber || '01'}
              </div>
            )}
          </section>

          {/* HÌNH THỨC THANH TOÁN */}
          <section className="rounded-xl border border-slate-200/70 bg-white p-2.5 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Hình thức thanh toán
              </span>

              <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-[#1766b1]">
                1 chạm
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {methods.map(({ id, label, short, Icon }) => {
                const active = payMethod === id;

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPayMethod(id)}
                    className={`relative flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-center transition active:scale-[0.98] ${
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

          {/* TIỀN MẶT */}
          {payMethod === 'cash' && (
            <section className="space-y-2.5 rounded-xl border border-slate-200/70 bg-white p-2.5 shadow-sm">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Tiền khách đưa
                </span>

                <div className="mt-1.5">
                  <MoneyInput
                    value={cashGiven}
                    setter={setCashGiven}
                    stepSize={5000}
                  />
                </div>

                <QuickCashBar
                  total={collectAmount}
                  value={cashGiven}
                  setter={setCashGiven}
                />
              </div>

              {shortage > 0 ? (
                <div className="flex items-center justify-between rounded-xl border border-amber-200/80 bg-amber-50/60 px-3 py-2.5">
                  <span className="text-xs font-semibold text-amber-700">
                    Còn thiếu
                  </span>

                  <span className="text-base font-bold tabular-nums text-amber-700">
                    {formatVND(shortage)}
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3 py-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    Tiền thối lại
                  </span>

                  <span className="text-lg font-bold tabular-nums text-emerald-700">
                    {formatVND(change)}
                  </span>
                </div>
              )}
            </section>
          )}

          {/* CHUYỂN KHOẢN */}
          {payMethod === 'transfer' && (
            <section className="rounded-xl border border-slate-200/70 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#1766b1] shadow-sm">
                  <CreditCard size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Chuyển khoản ngân hàng / QR
                  </p>

                  <p className="mt-0.5 text-lg font-bold tabular-nums text-[#1766b1]">
                    {formatVND(collectAmount)}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* KẾT HỢP */}
          {payMethod === 'mixed' && (
            <section className="space-y-2.5 rounded-xl border border-slate-200/70 bg-white p-2.5 shadow-sm">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Số tiền mặt
                  </span>

                  <span className="text-[11px] font-medium text-slate-400">
                    Tối đa {formatVND(collectAmount)}
                  </span>
                </div>

                <div className="mt-1.5">
                  <MoneyInput
                    value={mixedCash}
                    setter={setMixedCash}
                    max={collectAmount}
                    stepSize={5000}
                  />
                </div>

                <QuickCashBar
                  total={collectAmount}
                  value={mixedCash}
                  setter={setMixedCash}
                  max={collectAmount}
                />
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Cần chuyển khoản
                  </span>

                  <span className="text-lg font-bold tabular-nums text-[#1766b1]">
                    {formatVND(transferAmount)}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between border-t border-blue-100 pt-2 text-xs text-slate-500">
                  <span>
                    Tiền mặt: {formatVND(Math.min(mixed, collectAmount))}
                  </span>

                  <span className="font-semibold text-slate-700">
                    Tổng: {formatVND(collectAmount)}
                  </span>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* FOOTER */}
        <footer className="flex shrink-0 items-center gap-2 border-t border-slate-200/80 bg-white px-3 py-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex h-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 active:scale-[0.98] disabled:opacity-50"
          >
            Quay lại
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={
              saving ||
              collectAmount <= 0 ||
              (payMethod === 'cash' && cash < collectAmount) ||
              (payMethod === 'mixed' &&
                (mixed <= 0 || mixed >= collectAmount))
            }
            className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1766b1] px-3 text-sm font-semibold text-white shadow-sm shadow-blue-900/10 transition hover:bg-[#125494] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check size={18} strokeWidth={2.5} />

            <span className="truncate">
              {saving ? 'Đang xử lý...' : 'Xác nhận thu tiền'}
            </span>

            <span className="shrink-0 rounded-lg bg-white/15 px-2 py-1 text-xs font-semibold tabular-nums">
              {formatVND(collectAmount)}
            </span>
          </button>
        </footer>
      </div>
    </div>
  );
}
