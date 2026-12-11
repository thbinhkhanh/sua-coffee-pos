import React from 'react';
import { Building2, Wallet, TrendingUp, RotateCcw, CreditCard, AlertCircle } from 'lucide-react';
import { formatVND } from '../../utils/formatters';

function SummaryCard({ label, value, icon: Icon, tone = 'blue' }) {
  const styles = {
    blue: 'bg-blue-50 text-[#1766b1]',
    amber: 'bg-amber-50 text-amber-600',
    green: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
  };

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs sm:p-4 sm:shadow-sm">
      <div className="flex items-start justify-between gap-1.5 sm:items-center sm:gap-2">
        <p className="text-[10px] font-bold uppercase leading-tight tracking-tight text-slate-500 sm:text-xs sm:font-semibold sm:leading-normal sm:tracking-wide">
          {label}
        </p>
        <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${styles[tone]}`}>
          <Icon size={15} className="sm:h-[18px] sm:w-[18px]" />
        </div>
      </div>

      <p className="mt-1.5 truncate text-sm font-black tabular-nums tracking-tight text-slate-800 sm:mt-2 sm:text-xl sm:font-bold sm:tracking-normal">
        {formatVND(value)}
      </p>
    </div>
  );
}

export default function SuppliersPage({ s }) {
  const totals = s.supplierSummaries.reduce(
    (a, x) => ({
      p: a.p + x.totalPurchased,
      r: a.r + x.totalReturned,
      paid: a.paid + x.totalPaid,
      debt: a.debt + x.debtBalance,
    }),
    { p: 0, r: 0, paid: 0, debt: 0 }
  );

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Tổng quan công nợ */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        <SummaryCard
          label="Tổng nhập hàng"
          value={totals.p}
          icon={TrendingUp}
          tone="blue"
        />

        <SummaryCard
          label="Tổng trả hàng"
          value={totals.r}
          icon={RotateCcw}
          tone="amber"
        />

        <SummaryCard
          label="Đã thanh toán"
          value={totals.paid}
          icon={CreditCard}
          tone="green"
        />

        <SummaryCard
          label="Còn nợ đại lý"
          value={totals.debt}
          icon={AlertCircle}
          tone="rose"
        />
      </div>

      {/* Bảng công nợ nhà cung cấp */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-800">
              <Building2 size={19} className="text-[#1766b1]" />
              Tổng hợp công nợ đại lý / nhà cung cấp
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Công nợ còn phải trả = Tổng nhập hàng − Tổng trả hàng đại lý − Tổng đã thanh toán
            </p>
          </div>

          <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1766b1]">
            {s.supplierSummaries.length} nhà cung cấp
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                {[
                  'Đại lý / Nhà cung cấp',
                  'Tài khoản nhận tiền',
                  'Tổng tiền nhập',
                  'Đã trả hàng',
                  'Đã thanh toán',
                  'Còn nợ đại lý',
                  'Thao tác',
                ].map((x) => (
                  <th key={x} className="whitespace-nowrap px-4 py-3">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {s.supplierSummaries.map((sup) => (
                <tr
                  key={sup.id}
                  className="transition hover:bg-blue-50/30"
                >
                  <td className="min-w-52 px-4 py-3">
                    <p className="font-semibold text-slate-800">
                      {sup.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {sup.phone || 'Chưa có số điện thoại'}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">
                    {sup.bank || '—'}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-slate-700">
                    {formatVND(sup.totalPurchased)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-amber-600">
                    -{formatVND(sup.totalReturned)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-emerald-600">
                    -{formatVND(sup.totalPaid)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <span
                      className={`text-base font-bold tabular-nums ${
                        sup.debtBalance > 0
                          ? 'text-rose-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {formatVND(sup.debtBalance)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button
                      onClick={() => s.openPaySupplierModal(sup)}
                      disabled={sup.debtBalance <= 0}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1766b1] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#125493] disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      <Wallet size={14} />
                      Trả tiền đại lý
                    </button>
                  </td>
                </tr>
              ))}

              {s.supplierSummaries.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-slate-400"
                  >
                    Chưa có dữ liệu nhà cung cấp
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Lịch sử thanh toán */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
            <Wallet size={17} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800">
              Lịch sử thanh toán công nợ
            </h2>
            <p className="text-xs text-slate-500">
              Theo dõi các khoản đã thanh toán cho nhà cung cấp
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                {[
                  'Mã giao dịch',
                  'Ngày',
                  'Đại lý',
                  'Hình thức',
                  'Nguồn tiền',
                  'Ghi chú',
                  'Số tiền',
                ].map((x) => (
                  <th key={x} className="whitespace-nowrap px-4 py-2.5">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {s.supplierPayments.map((p) => (
                <tr
                  key={p.id}
                  className="transition hover:bg-blue-50/30"
                >
                  <td className="whitespace-nowrap px-4 py-2.5 font-semibold text-[#1766b1]">
                    {p.id}
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                    {p.date}
                  </td>

                  <td className="min-w-48 px-4 py-2.5 font-medium text-slate-700">
                    {s.suppliers.find(
                      (x) => x.id === p.supplierId
                    )?.name || 'Không xác định'}
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                    {p.method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                    {p.fromShiftCash ? 'Két tiền ca' : 'Nguồn khác'}
                  </td>

                  <td className="min-w-36 px-4 py-2.5 text-slate-500">
                    {p.note || '—'}
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5 text-right font-bold tabular-nums text-slate-800">
                    {formatVND(p.amount)}
                  </td>
                </tr>
              ))}

              {s.supplierPayments.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-slate-400"
                  >
                    Chưa có lịch sử thanh toán
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}