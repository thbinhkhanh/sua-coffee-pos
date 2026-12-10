
import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calculator,
  TrendingUp,
  Banknote,
  History,
  Play,
  LockKeyhole,
  Clock3,
  CalendarDays,
  Wallet,
  Receipt,
  ArrowDownCircle,
  RefreshCw,
  Filter,
} from 'lucide-react';

import { formatVND } from '../../utils/formatters';

const inputClass =
  'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400';

const todayString = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const monthString = () => todayString().slice(0, 7);

const yearString = () => todayString().slice(0, 4);

function getDate(value) {
  if (!value) return null;

  const date =
    typeof value?.toDate === 'function'
      ? value.toDate()
      : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function getDateKey(value) {
  const date = getDate(value);
  if (!date) return '';

  const pad = (n) => String(n).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatDate(value) {
  const date = getDate(value);
  if (!date) return 'Không có thông tin';

  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatDateTime(value) {
  const date = getDate(value);
  if (!date) return 'Không có thông tin';

  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function getNumber(value) {
  return Number(value) || 0;
}

function SummaryCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-2 text-xl font-bold tabular-nums text-slate-800">
        {value}
      </p>
    </div>
  );
}

function MoneyInput({
  value,
  onChange,
  placeholder = '0',
  disabled = false,
}) {
  const displayValue =
    value === '' || value === null || value === undefined
      ? ''
      : Number(value).toLocaleString('vi-VN');

  return (
    <input
      type="text"
      inputMode="numeric"
      value={displayValue}
      onChange={(e) => {
        const raw = e.target.value.replace(/\D/g, '');
        onChange(raw);
      }}
      placeholder={placeholder}
      disabled={disabled}
      className={inputClass}
    />
  );
}

// ============================================
// THẺ CHI TIẾT LỊCH SỬ
// ============================================

function HistoryValue({ label, value, isMoney = true }) {
  return (
    <div className="rounded-lg border border-slate-100 bg-white p-3">
      <p className="text-xs text-slate-500">{label}</p>

      <p className="mt-1 text-sm font-bold tabular-nums text-slate-800">
        {isMoney ? formatVND(getNumber(value)) : value ?? 0}
      </p>
    </div>
  );
}

function HistoryItem({ item }) {
  const difference = getNumber(item.cashDifference);

  return (
    <details className="group rounded-xl border border-slate-200 bg-white">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <History size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-800">
              Ca {item.id}
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              {formatDateTime(item.closedAt)}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-sm font-bold tabular-nums text-slate-800">
            {formatVND(item.actualCashCounted)}
          </p>

          <p
            className={`mt-0.5 text-xs font-semibold ${
              difference > 0
                ? 'text-sky-600'
                : difference < 0
                  ? 'text-rose-600'
                  : 'text-emerald-600'
            }`}
          >
            {difference > 0 ? '+' : ''}
            {formatVND(difference)}
          </p>
        </div>
      </summary>

      <div className="grid grid-cols-1 gap-3 border-t border-slate-100 bg-slate-50/70 p-3 sm:grid-cols-2 lg:grid-cols-3">
        <HistoryValue label="Tiền đầu ca" value={item.openingCash} />

        <HistoryValue label="Thu tiền mặt" value={item.cashSales} />

        <HistoryValue label="Thu chuyển khoản" value={item.transferSales} />

        <HistoryValue
          label="Hoàn tiền mặt"
          value={item.cashCustomerRefunds}
        />

        <HistoryValue
          label="Chi trả nhà cung cấp từ két"
          value={item.cashPaidToSuppliersFromShift}
        />

        <HistoryValue
          label="Tiền dự kiến"
          value={item.expectedCashInDrawer}
        />

        <HistoryValue
          label="Tiền thực đếm"
          value={item.actualCashCounted}
        />

        <HistoryValue label="Doanh thu thuần" value={item.netSales} />

        <HistoryValue
          label="Số hóa đơn"
          value={item.orderCount}
          isMoney={false}
        />

        <HistoryValue label="Doanh thu trước giảm giá" value={item.grossSales} />

        <HistoryValue label="Tổng giảm giá" value={item.totalDiscount} />

        <HistoryValue
          label="Tổng hoàn tiền khách"
          value={item.totalCustomerRefunds}
        />
      </div>

      <div className="border-t border-slate-100 px-3 py-2 text-xs text-slate-500">
        Bắt đầu: {formatDateTime(item.startedAt)}
        <span className="mx-2">•</span>
        Chốt: {formatDateTime(item.closedAt)}
      </div>
    </details>
  );
}

// ============================================
// BÁO CÁO THEO THỜI GIAN
// ============================================

function PeriodReport({ history }) {
  const [period, setPeriod] = useState('month');

  const [selectedDate, setSelectedDate] = useState(todayString());
  const [selectedMonth, setSelectedMonth] = useState(monthString());
  const [selectedYear, setSelectedYear] = useState(yearString());

  const [fromDate, setFromDate] = useState(todayString().slice(0, 8) + '01');
  const [toDate, setToDate] = useState(todayString());

  const filteredHistory = useMemo(() => {
    return history
      .filter((item) => {
        if (item.status !== 'closed') return false;

        const dateKey = getDateKey(item.closedAt);

        if (!dateKey) return false;

        if (period === 'day') {
          return dateKey === selectedDate;
        }

        if (period === 'month') {
          return dateKey.startsWith(selectedMonth);
        }

        if (period === 'year') {
          return dateKey.startsWith(selectedYear);
        }

        if (period === 'range') {
          return dateKey >= fromDate && dateKey <= toDate;
        }

        return false;
      })
      .sort((a, b) => {
        return (
          new Date(b.closedAt).getTime() -
          new Date(a.closedAt).getTime()
        );
      });
  }, [
    history,
    period,
    selectedDate,
    selectedMonth,
    selectedYear,
    fromDate,
    toDate,
  ]);

  const stats = useMemo(() => {
    return filteredHistory.reduce(
      (result, item) => {
        result.grossSales += getNumber(item.grossSales);
        result.netSales += getNumber(item.netSales);
        result.totalDiscount += getNumber(item.totalDiscount);

        result.orderCount += getNumber(item.orderCount);

        result.cashSales += getNumber(item.cashSales);
        result.transferSales += getNumber(item.transferSales);

        result.totalCustomerRefunds += getNumber(
          item.totalCustomerRefunds
        );

        result.cashCustomerRefunds += getNumber(
          item.cashCustomerRefunds
        );

        result.cashPaidToSuppliersFromShift += getNumber(
          item.cashPaidToSuppliersFromShift
        );

        result.cashDifference += getNumber(item.cashDifference);

        result.shiftCount += 1;

        return result;
      },
      {
        grossSales: 0,
        netSales: 0,
        totalDiscount: 0,
        orderCount: 0,
        cashSales: 0,
        transferSales: 0,
        totalCustomerRefunds: 0,
        cashCustomerRefunds: 0,
        cashPaidToSuppliersFromShift: 0,
        cashDifference: 0,
        shiftCount: 0,
      }
    );
  }, [filteredHistory]);

  // Nhóm dữ liệu theo ngày
  const dailyStats = useMemo(() => {
    const groups = {};

    filteredHistory.forEach((item) => {
      const key = getDateKey(item.closedAt);

      if (!key) return;

      if (!groups[key]) {
        groups[key] = {
          date: key,
          shiftCount: 0,
          orderCount: 0,
          grossSales: 0,
          netSales: 0,
          cashSales: 0,
          transferSales: 0,
          totalDiscount: 0,
          totalCustomerRefunds: 0,
        };
      }

      const group = groups[key];

      group.shiftCount += 1;
      group.orderCount += getNumber(item.orderCount);
      group.grossSales += getNumber(item.grossSales);
      group.netSales += getNumber(item.netSales);
      group.cashSales += getNumber(item.cashSales);
      group.transferSales += getNumber(item.transferSales);
      group.totalDiscount += getNumber(item.totalDiscount);
      group.totalCustomerRefunds += getNumber(
        item.totalCustomerRefunds
      );
    });

    return Object.values(groups).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  }, [filteredHistory]);

  const maxDailyRevenue = Math.max(
    1,
    ...dailyStats.map((item) => item.netSales)
  );

  const periodLabel = {
    day: 'ngày',
    month: 'tháng',
    year: 'năm',
    range: 'khoảng thời gian',
  }[period];

  const validRange = period !== 'range' || fromDate <= toDate;

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      {/* TIÊU ĐỀ */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
            <CalendarDays size={19} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800">
              Thống kê doanh thu
            </h2>

            <p className="text-xs text-slate-500">
              Báo cáo các ca đã chốt
            </p>
          </div>
        </div>

        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1766b1]">
          {filteredHistory.length} ca được chọn
        </span>
      </div>

      {/* BỘ LỌC */}
      <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
          <Filter size={16} className="text-[#1766b1]" />
          Bộ lọc thời gian
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { id: 'day', label: 'Theo ngày' },
            { id: 'month', label: 'Theo tháng' },
            { id: 'year', label: 'Theo năm' },
            { id: 'range', label: 'Từ ngày đến ngày' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPeriod(item.id)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                period === item.id
                  ? 'border-[#1766b1] bg-[#1766b1] text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {period === 'day' && (
            <label className="text-xs font-semibold text-slate-600">
              Chọn ngày
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className={inputClass}
              />
            </label>
          )}

          {period === 'month' && (
            <label className="text-xs font-semibold text-slate-600">
              Chọn tháng
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className={inputClass}
              />
            </label>
          )}

          {period === 'year' && (
            <label className="text-xs font-semibold text-slate-600">
              Chọn năm
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className={inputClass}
              >
                {Array.from(
                  { length: 12 },
                  (_, i) => Number(yearString()) - i
                ).map((year) => (
                  <option key={year} value={String(year)}>
                    Năm {year}
                  </option>
                ))}
              </select>
            </label>
          )}

          {period === 'range' && (
            <>
              <label className="text-xs font-semibold text-slate-600">
                Từ ngày
                <input
                  type="date"
                  value={fromDate}
                  max={toDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Đến ngày
                <input
                  type="date"
                  value={toDate}
                  min={fromDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className={inputClass}
                />
              </label>
            </>
          )}
        </div>
      </div>

      {!validRange ? (
        <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600">
          Ngày bắt đầu không được lớn hơn ngày kết thúc.
        </p>
      ) : (
        <>
          {/* TỔNG QUAN THỐNG KÊ */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              label="Doanh thu thuần"
              value={formatVND(stats.netSales)}
              icon={TrendingUp}
            />

            <SummaryCard
              label="Tổng hóa đơn"
              value={stats.orderCount.toLocaleString('vi-VN')}
              icon={Receipt}
            />

            <SummaryCard
              label="Thu tiền mặt"
              value={formatVND(stats.cashSales)}
              icon={Banknote}
            />

            <SummaryCard
              label="Thu chuyển khoản"
              value={formatVND(stats.transferSales)}
              icon={Calculator}
            />

            <SummaryCard
              label="Doanh thu trước giảm giá"
              value={formatVND(stats.grossSales)}
              icon={BarChart3}
            />

            <SummaryCard
              label="Tổng giảm giá"
              value={formatVND(stats.totalDiscount)}
              icon={ArrowDownCircle}
            />

            <SummaryCard
              label="Hoàn tiền khách"
              value={formatVND(stats.totalCustomerRefunds)}
              icon={RefreshCw}
            />

            <SummaryCard
              label="Số ca đã chốt"
              value={stats.shiftCount}
              icon={History}
            />
          </div>

          {/* CHI TIẾT THU CHI */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">
                Chi trả nhà cung cấp từ két ca
              </p>

              <p className="mt-1 text-base font-bold tabular-nums text-slate-800">
                {formatVND(stats.cashPaidToSuppliersFromShift)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">
                Tổng chênh lệch kiểm kê
              </p>

              <p
                className={`mt-1 text-base font-bold tabular-nums ${
                  stats.cashDifference > 0
                    ? 'text-sky-600'
                    : stats.cashDifference < 0
                      ? 'text-rose-600'
                      : 'text-emerald-600'
                }`}
              >
                {stats.cashDifference > 0 ? '+' : ''}
                {formatVND(stats.cashDifference)}
              </p>
            </div>
          </div>

          {/* BIỂU ĐỒ DOANH THU THEO NGÀY */}
          <div className="rounded-xl border border-slate-100 p-3">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <TrendingUp size={17} className="text-[#1766b1]" />
                Doanh thu theo ngày
              </h3>

              <span className="text-xs text-slate-400">
                {periodLabel}
              </span>
            </div>

            {dailyStats.length > 0 ? (
              <div className="space-y-3">
                {dailyStats.map((item) => {
                  const percent =
                    (item.netSales / maxDailyRevenue) * 100;

                  return (
                    <div
                      key={item.date}
                      className="grid grid-cols-[75px_minmax(0,1fr)_auto] items-center gap-2 text-xs"
                    >
                      <span className="font-semibold text-slate-600">
                        {formatDate(`${item.date}T12:00:00`)}
                      </span>

                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#1766b1] transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      <b className="whitespace-nowrap text-right tabular-nums text-slate-700">
                        {formatVND(item.netSales)}
                      </b>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-slate-400">
                Không có dữ liệu trong khoảng thời gian đã chọn.
              </p>
            )}
          </div>

          {/* BẢNG THEO NGÀY */}
          <div className="overflow-hidden rounded-xl border border-slate-100">
            <div className="border-b border-slate-100 bg-slate-50 px-3 py-3">
              <h3 className="text-sm font-bold text-slate-800">
                Chi tiết thống kê theo ngày
              </h3>
            </div>

            {dailyStats.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-xs">
                  <thead className="border-b border-slate-100 bg-white text-slate-500">
                    <tr>
                      <th className="px-3 py-3">Ngày</th>
                      <th className="px-3 py-3 text-center">Số ca</th>
                      <th className="px-3 py-3 text-right">Hóa đơn</th>
                      <th className="px-3 py-3 text-right">Tiền mặt</th>
                      <th className="px-3 py-3 text-right">Chuyển khoản</th>
                      <th className="px-3 py-3 text-right">Doanh thu thuần</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {dailyStats.map((item) => (
                      <tr key={item.date} className="hover:bg-blue-50/30">
                        <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-700">
                          {formatDate(`${item.date}T12:00:00`)}
                        </td>

                        <td className="px-3 py-3 text-center text-slate-600">
                          {item.shiftCount}
                        </td>

                        <td className="px-3 py-3 text-right tabular-nums text-slate-600">
                          {item.orderCount}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-600">
                          {formatVND(item.cashSales)}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-600">
                          {formatVND(item.transferSales)}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-right font-bold tabular-nums text-slate-800">
                          {formatVND(item.netSales)}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                  <tfoot className="border-t border-slate-200 bg-slate-50 font-bold text-slate-800">
                    <tr>
                      <td className="px-3 py-3">TỔNG CỘNG</td>
                      <td className="px-3 py-3 text-center">
                        {stats.shiftCount}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {stats.orderCount}
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        {formatVND(stats.cashSales)}
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        {formatVND(stats.transferSales)}
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        {formatVND(stats.netSales)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-slate-400">
                Chưa có dữ liệu thống kê.
              </p>
            )}
          </div>

          {/* DANH SÁCH CA THUỘC KHOẢNG THỜI GIAN */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-800">
                Chi tiết các ca đã chốt
              </h3>

              <span className="text-xs text-slate-500">
                {filteredHistory.length} ca
              </span>
            </div>

            {filteredHistory.length > 0 ? (
              filteredHistory.map((item) => (
                <HistoryItem key={item.id} item={item} />
              ))
            ) : (
              <div className="rounded-lg border border-dashed border-slate-200 py-8 text-center">
                <History size={25} className="mx-auto text-slate-300" />

                <p className="mt-2 text-sm font-medium text-slate-500">
                  Không có ca nào được chốt trong thời gian này.
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}


function ShiftHistoryCharts({ history = [] }) {
  const validHistory = history.filter((item) => {
    const date = item.closedAt?.toDate
      ? item.closedAt.toDate()
      : new Date(item.closedAt);

    return !Number.isNaN(date.getTime());
  });

  const dailyMap = {};

  validHistory.forEach((item) => {
    const date = item.closedAt?.toDate
      ? item.closedAt.toDate()
      : new Date(item.closedAt);

    const key = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');

    if (!dailyMap[key]) {
      dailyMap[key] = {
        date: key,
        netSales: 0,
        cashSales: 0,
        transferSales: 0,
      };
    }

    dailyMap[key].netSales += Number(item.netSales) || 0;
    dailyMap[key].cashSales += Number(item.cashSales) || 0;
    dailyMap[key].transferSales += Number(item.transferSales) || 0;
  });

  const dailyData = Object.values(dailyMap)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  const maxRevenue = Math.max(
    ...dailyData.map((item) => item.netSales),
    1
  );

  const totalCash = validHistory.reduce(
    (sum, item) => sum + (Number(item.cashSales) || 0),
    0
  );

  const totalTransfer = validHistory.reduce(
    (sum, item) => sum + (Number(item.transferSales) || 0),
    0
  );

  const totalPayment = totalCash + totalTransfer;

  const cashPercent = totalPayment
    ? (totalCash / totalPayment) * 100
    : 0;

  const transferPercent = totalPayment
    ? (totalTransfer / totalPayment) * 100
    : 0;

  const formatDate = (value) => {
    const [year, month, day] = value.split('-');
    return `${day}/${month}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* BIỂU ĐỒ DOANH THU */}
      <section className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-800">
              Doanh thu theo ngày
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Tối đa 14 ngày gần nhất có dữ liệu
            </p>
          </div>
          <BarChart3 className="w-5 h-5 text-blue-600" />
        </div>

        {dailyData.length === 0 ? (
          <div className="h-52 flex items-center justify-center text-sm text-slate-400">
            Chưa có dữ liệu lịch sử chốt ca
          </div>
        ) : (
          <>
            <div className="h-52 flex items-end gap-2 border-b border-slate-200 pb-2">
              {dailyData.map((item) => {
                const height = Math.max(
                  (item.netSales / maxRevenue) * 100,
                  item.netSales > 0 ? 3 : 0
                );

                return (
                  <div
                    key={item.date}
                    className="flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-1"
                    title={`${formatDate(item.date)}: ${formatVND(item.netSales)}`}
                  >
                    <span className="text-[10px] text-slate-500 truncate max-w-full">
                      {item.netSales > 0
                        ? `${Math.round(item.netSales / 1000)}k`
                        : ''}
                    </span>

                    <div
                      className="w-full max-w-10 rounded-t-md bg-blue-500 hover:bg-blue-600 transition-all"
                      style={{ height: `${height}%` }}
                    />

                    <span className="text-[10px] text-slate-500 whitespace-nowrap">
                      {formatDate(item.date)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex justify-between text-xs text-slate-500">
              <span>Tổng doanh thu:</span>
              <strong className="text-blue-700">
                {formatVND(
                  dailyData.reduce(
                    (sum, item) => sum + item.netSales,
                    0
                  )
                )}
              </strong>
            </div>
          </>
        )}
      </section>

      {/* BIỂU ĐỒ THANH TOÁN */}
      {/* BIỂU ĐỒ TRÒN CƠ CẤU THANH TOÁN */}
    <section className="bg-white border border-slate-200 rounded-xl p-4">
    <div className="flex items-center justify-between mb-4">
        <div>
        <h3 className="font-bold text-slate-800">
            Cơ cấu thanh toán
        </h3>
        <p className="text-xs text-slate-500 mt-1">
            Tỷ lệ tiền mặt và chuyển khoản
        </p>
        </div>
        <Banknote className="w-5 h-5 text-emerald-600" />
    </div>

    {totalPayment === 0 ? (
        <div className="h-52 flex items-center justify-center text-sm text-slate-400">
        Chưa có dữ liệu thanh toán
        </div>
    ) : (
        <div className="min-h-52 flex flex-col sm:flex-row items-center justify-center gap-6">
        {/* Biểu đồ tròn */}
        <div className="relative w-44 h-44 shrink-0">
            <div
            className="w-full h-full rounded-full"
            style={{
                background: `conic-gradient(
                #10b981 0% ${cashPercent}%,
                #3b82f6 ${cashPercent}% 100%
                )`,
            }}
            />

            {/* Lỗ giữa biểu đồ */}
            <div className="absolute inset-0 m-auto w-28 h-28 rounded-full bg-white flex flex-col items-center justify-center shadow-inner">
            <span className="text-xs text-slate-500">
                Tổng thanh toán
            </span>
            <strong className="text-sm text-slate-800 text-center px-1">
                {formatVND(totalPayment)}
            </strong>
            </div>
        </div>

        {/* Chú thích */}
        <div className="flex-1 w-full space-y-5">
            <div>
            <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm text-slate-600">
                <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
                Tiền mặt
                </span>
                <strong className="text-emerald-700">
                {cashPercent.toFixed(1)}%
                </strong>
            </div>
            <p className="font-bold text-slate-800 mt-1 pl-5">
                {formatVND(totalCash)}
            </p>
            </div>

            <div>
            <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm text-slate-600">
                <span className="w-3 h-3 rounded-full bg-blue-500 shrink-0" />
                Chuyển khoản
                </span>
                <strong className="text-blue-700">
                {transferPercent.toFixed(1)}%
                </strong>
            </div>
            <p className="font-bold text-slate-800 mt-1 pl-5">
                {formatVND(totalTransfer)}
            </p>
            </div>
        </div>
        </div>
    )}
    </section>
    </div>
  );
}


// ============================================
// TRANG BÁO CÁO CHÍNH
// ============================================

export default function ReportsPage({ s }) {
  const m = s.shiftMetrics || s.metrics;

  const cashDiff =
    getNumber(s.actualCashCounted) -
    getNumber(m.expectedCashInDrawer);

  const hourlyMax = s.reportStats.maxHourly || 0;

  const handleOpeningCashChange = (value) => {
    s.setOpeningCash(Math.max(0, Number(value) || 0));
  };

  const handleActualCashChange = (value) => {
    s.setActualCashCounted(value);
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      {/* TỔNG QUAN CA HIỆN TẠI */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Doanh thu thuần trong ca"
          value={formatVND(m.netSales)}
          icon={TrendingUp}
        />

        <SummaryCard
          label="Số hóa đơn trong ca"
          value={m.orderCount}
          icon={BarChart3}
        />

        <SummaryCard
          label="Thu tiền mặt trong ca"
          value={formatVND(m.cashSales)}
          icon={Banknote}
        />

        <SummaryCard
          label="Thu chuyển khoản trong ca"
          value={formatVND(m.transferSales)}
          icon={Calculator}
        />
      </div>

      {/* BIỂU ĐỒ VÀ MÓN BÁN CHẠY */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-800">
            <TrendingUp size={19} className="text-[#1766b1]" />
            Doanh thu theo khung giờ
          </h2>

          {s.reportStats.hourlyData.length > 0 ? (
            <div className="space-y-3">
              {s.reportStats.hourlyData.map((d) => {
                const percent =
                  hourlyMax > 0
                    ? Math.min((d.revenue / hourlyMax) * 100, 100)
                    : 0;

                return (
                  <div
                    key={d.hour}
                    className="grid grid-cols-[45px_minmax(0,1fr)_105px] items-center gap-2 text-xs"
                  >
                    <span className="font-semibold text-slate-600">
                      {d.hour}
                    </span>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#1766b1] transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <b className="text-right tabular-nums text-slate-700">
                      {formatVND(d.revenue)}
                    </b>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-slate-400">
              Chưa có dữ liệu doanh thu.
            </p>
          )}
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-800">
              <BarChart3 size={19} className="text-[#1766b1]" />
              Món bán chạy theo doanh thu
            </h2>
          </div>

          <div className="overflow-x-auto px-4">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="py-3">Thức uống</th>
                  <th className="whitespace-nowrap py-3 text-right">
                    Số lượng
                  </th>
                  <th className="whitespace-nowrap py-3 text-right">
                    Doanh thu
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {s.reportStats.topProducts.map((p, i) => (
                  <tr key={p.name} className="hover:bg-blue-50/30">
                    <td className="py-2.5 font-medium text-slate-700">
                      <span className="mr-2 text-xs font-bold text-[#1766b1]">
                        #{i + 1}
                      </span>
                      {p.name}
                    </td>

                    <td className="py-2.5 text-right tabular-nums text-slate-600">
                      {p.qty}
                    </td>

                    <td className="whitespace-nowrap py-2.5 text-right font-semibold tabular-nums text-slate-800">
                      {formatVND(p.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!s.reportStats.topProducts.length && (
              <p className="py-8 text-center text-sm text-slate-400">
                Chưa có dữ liệu.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* THỐNG KÊ THEO NGÀY / THÁNG / NĂM */}
      <PeriodReport history={s.shiftHistory || []} />

      {/* CHỐT CA */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-1 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
            <Calculator size={19} />
          </div>

          <h2 className="text-base font-bold text-slate-800">
            Chốt ca & kiểm kê két tiền
          </h2>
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
              Mã ca: <b className="text-slate-700">{s.shiftId}</b>
            </span>
          )}
        </div>

        <p className="mb-4 text-xs text-slate-500">
          Tiền dự kiến = Tiền đầu ca + Thu tiền mặt − Hoàn tiền mặt − Chi trả đại lý từ két ca
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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

            <p className="mt-1 text-base font-bold tabular-nums text-slate-800">
              {formatVND(m.cashSales)}
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Chi từ két ca</p>

            <p className="mt-1 text-base font-bold tabular-nums text-slate-800">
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

            <p className="mt-1 text-lg font-bold tabular-nums text-[#1766b1]">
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
                  onChange={handleActualCashChange}
                  placeholder="Nhập số tiền kiểm đếm"
                  disabled={s.shiftLoading}
                />
              </label>

              <button
                onClick={s.closeShift}
                disabled={s.shiftLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1766b1] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#125493] disabled:cursor-not-allowed disabled:opacity-50"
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
            Ca đã được chốt và lưu vào lịch sử. Không thể ghi thêm hóa đơn vào ca này.
          </div>
        )}

        {/* BẮT ĐẦU CA MỚI */}
        {s.shiftClosed && !s.shiftLoading && (
          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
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
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1766b1] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#125493]"
              >
                <Play size={16} />
                Bắt đầu ca mới
              </button>
            </div>
          </div>
        )}
      </section>

      {/* BIỂU ĐỒ THỐNG KÊ LỊCH SỬ */}
      <ShiftHistoryCharts history={s.shiftHistory || []} />

      {/* LỊCH SỬ CHỐT CA */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
            <History size={19} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800">
              Lịch sử chốt ca
            </h2>

            <p className="text-xs text-slate-500">
              {(s.shiftHistory || []).length} ca đã được lưu
            </p>
          </div>
        </div>

        {s.shiftHistory?.length > 0 ? (
          <div className="space-y-2">
            {s.shiftHistory.map((item) => (
              <HistoryItem key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-200 py-8 text-center">
            <History size={25} className="mx-auto text-slate-300" />

            <p className="mt-2 text-sm font-medium text-slate-500">
              Chưa có lịch sử chốt ca.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
