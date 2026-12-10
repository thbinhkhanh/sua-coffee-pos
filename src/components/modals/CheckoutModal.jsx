
import React from 'react';
import {
  Wallet,
  Banknote,
  ArrowLeftRight,
  Check,
  Plus,
  Minus,
  CreditCard,
} from 'lucide-react';

import Modal from './Modal';
import { formatVND } from '../../utils/formatters';

const parseNumber = (value) =>
  Number(String(value ?? '').replace(/\D/g, '')) || 0;

const formatNumber = (value) =>
  parseNumber(value).toLocaleString('vi-VN');

// Tạo mã đơn hàng: ORD-DDMMYYYY-HHMMSS
export const generateOrderId = () => {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');

  const date =
    pad(now.getDate()) +
    pad(now.getMonth() + 1) +
    now.getFullYear();

  const time =
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds());

  return `ORD-${date}-${time}`;
};

function MoneyInput({ value, setter, max }) {
  const handleChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    const number = parseNumber(raw);

    setter(
      String(max !== undefined ? Math.min(number, max) : number)
    );
  };

  const step = (amount) => {
    const next = Math.max(0, parseNumber(value) + amount);
    setter(String(max !== undefined ? Math.min(next, max) : next));
  };

  return (
    <div className="mt-1.5 flex overflow-hidden rounded-xl border border-slate-200 bg-white transition focus-within:border-[#1766b1] focus-within:ring-2 focus-within:ring-blue-100">
      <input
        type="text"
        inputMode="numeric"
        value={value === '' ? '' : formatNumber(value)}
        onChange={handleChange}
        placeholder="Nhập số tiền"
        className="w-full min-w-0 bg-transparent px-3 py-2.5 text-base font-semibold text-slate-800 outline-none placeholder:text-slate-400"
      />

      <div className="flex shrink-0 border-l border-slate-200">
        <button
          type="button"
          onClick={() => step(1000)}
          className="flex w-10 items-center justify-center text-slate-500 transition hover:bg-blue-50 hover:text-[#1766b1]"
          title="Tăng 1.000đ"
        >
          <Plus size={16} />
        </button>

        <button
          type="button"
          onClick={() => step(-1000)}
          className="flex w-10 items-center justify-center border-l border-slate-200 text-slate-500 transition hover:bg-blue-50 hover:text-[#1766b1]"
          title="Giảm 1.000đ"
        >
          <Minus size={16} />
        </button>
      </div>
    </div>
  );
}

export default function CheckoutModal({ s }) {
  if (!s.isCheckoutOpen) return null;

  const methods = [
    {
      id: 'cash',
      label: 'Tiền mặt',
      description: 'Khách trả trực tiếp',
      Icon: Banknote,
    },
    {
      id: 'transfer',
      label: 'Chuyển khoản',
      description: 'Thanh toán ngân hàng',
      Icon: CreditCard,
    },
    {
      id: 'mixed',
      label: 'Kết hợp',
      description: 'Tiền mặt và chuyển khoản',
      Icon: ArrowLeftRight,
    },
  ];

  const cashGiven = parseNumber(s.cashGiven);
  const mixedCash = parseNumber(s.mixedCash);

  const change = Math.max(0, cashGiven - s.cartTotal);
  const transferAmount = Math.max(0, s.cartTotal - mixedCash);

  return (
    <Modal
      title="Thanh toán đơn hàng"
      onClose={() => s.setIsCheckoutOpen(false)}
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <button
            onClick={() => s.setIsCheckoutOpen(false)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeftRight size={16} />
            Quay lại
          </button>

          <button
            onClick={s.handleConfirmPayment}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1766b1] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#123b70] active:scale-[0.98]"
          >
            <Check size={18} />
            Xác nhận thanh toán
          </button>
        </div>
      }
    >
      <div className="space-y-4 bg-white">

        {/* Tổng tiền */}
        <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3.5">
          <div className="flex items-center gap-2 text-sm font-medium text-[#1766b1]">
            <Wallet size={18} />
            Khách cần thanh toán
          </div>

          <p className="mt-1 text-2xl font-extrabold tracking-tight text-[#123b70]">
            {formatVND(s.cartTotal)}
          </p>
        </div>

        {/* Hình thức thanh toán */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">
              Hình thức thanh toán
            </h3>

            <span className="text-xs text-slate-400">
              Chọn một hình thức
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {methods.map(({ id, label, description, Icon }) => {
              const active = s.payMethod === id;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => s.setPayMethod(id)}
                  className={`relative flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-center transition ${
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

                  <Icon size={21} />

                  <span className="text-sm font-bold">
                    {label}
                  </span>

                  <span className="text-[11px] text-slate-400">
                    {description}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Tiền mặt */}
        {s.payMethod === 'cash' && (
          <section className="space-y-3">
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">
                Tiền khách đưa
              </span>

              <MoneyInput
                value={s.cashGiven}
                setter={s.setCashGiven}
              />
            </label>

            <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3">
              <span className="text-sm font-semibold text-slate-700">
                Tiền thối lại
              </span>

              <b className="text-lg font-bold text-emerald-700">
                {formatVND(change)}
              </b>
            </div>
          </section>
        )}

        {/* Chuyển khoản */}
        {s.payMethod === 'transfer' && (
          <div className="flex items-center gap-3 rounded-xl border border-sky-100 bg-sky-50/70 p-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sky-600">
              <CreditCard size={21} />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-sky-900">
                Thanh toán bằng chuyển khoản
              </p>

              <p className="mt-0.5 text-sm text-sky-700">
                Số tiền:
                <b className="ml-1">
                  {formatVND(s.cartTotal)}
                </b>
              </p>
            </div>
          </div>
        )}

        {/* Thanh toán kết hợp */}
        {s.payMethod === 'mixed' && (
          <section className="space-y-3">
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">
                Số tiền mặt
              </span>

              <MoneyInput
                value={s.mixedCash}
                setter={s.setMixedCash}
                max={s.cartTotal}
              />
            </label>

            <div className="rounded-xl border border-sky-100 bg-sky-50/70 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">
                  Chuyển khoản
                </span>

                <b className="text-lg font-bold text-sky-700">
                  {formatVND(transferAmount)}
                </b>
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-sky-100 pt-2 text-xs text-slate-500">
                <span>Tổng thanh toán</span>
                <span className="font-semibold text-slate-700">
                  {formatVND(s.cartTotal)}
                </span>
              </div>
            </div>
          </section>
        )}
      </div>
    </Modal>
  );
}
