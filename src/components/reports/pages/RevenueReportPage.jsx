
import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  TrendingUp,
  Receipt,
  Banknote,
  CreditCard,
  RotateCcw,
  Wallet,
  ShoppingBag,
  ArrowUpRight,
  BarChart3,
} from 'lucide-react';

import { formatVND } from '../../../utils/formatters';

// ==========================================
// HÀM DÙNG CHUNG
// ==========================================

const pad = (value) => String(value).padStart(2, '0');

const getTodayKey = () => {
  const now = new Date();

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

// Chuyển ngày từ nhiều định dạng về YYYY-MM-DD
const getDateKey = (value) => {
  if (!value) return '';

  // Firestore Timestamp
  if (typeof value?.toDate === 'function') {
    return getDateKey(value.toDate());
  }

  // Date object
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  }

  const str = String(value).trim();

  // DD/MM/YYYY hoặc DD-MM-YYYY
  const vnMatch = str.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);

  if (vnMatch) {
    return `${vnMatch[3]}-${pad(vnMatch[2])}-${pad(vnMatch[1])}`;
  }

  // YYYY-MM-DD hoặc ISO datetime
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  const parsed = new Date(str);

  if (Number.isNaN(parsed.getTime())) return '';

  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
};

const formatDate = (key) => {
  if (!key) return '';

  const [year, month, day] = key.split('-');

  return `${day}/${month}/${year}`;
};

const getOrderGross = (order) => {
  return (order.items || []).reduce((sum, item) => {
    return (
      sum +
      (Number(item.unitPrice) || 0) *
        (Number(item.qty) || 0)
    );
  }, 0);
};

const getPaymentAmount = (order, method) => {
  return (order.payments || [])
    .filter((payment) => {
      if (method === 'cash') {
        return payment.method === 'cash';
      }

      return (
        payment.method === 'transfer' ||
        payment.method === 'bank_transfer'
      );
    })
    .reduce(
      (sum, payment) => sum + (Number(payment.amount) || 0),
      0
    );
};

const isCashMethod = (method) => method === 'cash';

const isTransferMethod = (method) =>
  method === 'transfer' || method === 'bank_transfer';

const CardStat = ({ title, value, subtitle, icon: Icon, color = 'blue' }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
    red: 'bg-rose-50 text-rose-600',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 break-words text-xl font-bold text-slate-800">
            {formatVND(value)}
          </p>

          {subtitle && (
            <p className="mt-1 text-xs text-slate-400">
              {subtitle}
            </p>
          )}
        </div>

        <div className={`rounded-xl p-2.5 ${colors[color]}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
};

// ==========================================
// TRANG BÁO CÁO DOANH THU
// ==========================================

export default function RevenueReportPage({
  orders = [],
  customerReturns = [],
  history = [],
}) {
  const [period, setPeriod] = useState('day');
  const [selectedDate, setSelectedDate] = useState(getTodayKey());
  const [selectedMonth, setSelectedMonth] = useState(
    getTodayKey().slice(0, 7)
  );
  const [selectedYear, setSelectedYear] = useState(
    getTodayKey().slice(0, 4)
  );

  const [fromDate, setFromDate] = useState(getTodayKey());
  const [toDate, setToDate] = useState(getTodayKey());

  // ==========================================
  // LỌC HÓA ĐƠN THEO KHOẢNG THỜI GIAN
  // ==========================================

  const filteredOrders = useMemo(() => {
    return (orders || []).filter((order) => {
      if (order.status !== 'paid') return false;

      const dateKey = getDateKey(order.date);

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
    });
  }, [
    orders,
    period,
    selectedDate,
    selectedMonth,
    selectedYear,
    fromDate,
    toDate,
  ]);

  // ==========================================
  // LỌC PHIẾU HOÀN TIỀN THEO NGÀY HOÀN
  // ==========================================

  const filteredReturns = useMemo(() => {
    return (customerReturns || []).filter((item) => {
      const dateKey = getDateKey(item.date);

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
    });
  }, [
    customerReturns,
    period,
    selectedDate,
    selectedMonth,
    selectedYear,
    fromDate,
    toDate,
  ]);

  // ==========================================
  // TÍNH TỔNG DOANH THU
  // ==========================================

  const stats = useMemo(() => {
    let grossSales = 0;
    let totalDiscount = 0;
    let cashSales = 0;
    let transferSales = 0;

    filteredOrders.forEach((order) => {
      grossSales += getOrderGross(order);

      totalDiscount += Number(order.discount) || 0;

      cashSales += getPaymentAmount(order, 'cash');

      transferSales += getPaymentAmount(order, 'transfer');
    });

    const totalCustomerRefunds = filteredReturns.reduce(
      (sum, item) => sum + (Number(item.amount) || 0),
      0
    );

    const cashCustomerRefunds = filteredReturns
      .filter((item) => isCashMethod(item.method))
      .reduce(
        (sum, item) => sum + (Number(item.amount) || 0),
        0
      );

    const transferCustomerRefunds = filteredReturns
      .filter((item) => isTransferMethod(item.method))
      .reduce(
        (sum, item) => sum + (Number(item.amount) || 0),
        0
      );

    const netSales =
      grossSales - totalDiscount - totalCustomerRefunds;

    return {
      grossSales,
      totalDiscount,
      totalCustomerRefunds,
      netSales,

      orderCount: filteredOrders.length,

      cashSales,
      transferSales,

      cashCustomerRefunds,
      transferCustomerRefunds,

      cashNet:
        cashSales - cashCustomerRefunds,

      transferNet:
        transferSales - transferCustomerRefunds,
    };
  }, [filteredOrders, filteredReturns]);

  // ==========================================
  // THỐNG KÊ SẢN PHẨM
  // ==========================================

  const topProducts = useMemo(() => {
    const map = {};

    filteredOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const returnedQty = Number(item.returnedQty) || 0;

        const qty = Math.max(
          0,
          (Number(item.qty) || 0) - returnedQty
        );

        const revenue =
          qty * (Number(item.unitPrice) || 0);

        const key = item.productId || item.name;

        if (!map[key]) {
          map[key] = {
            name: item.name || 'Sản phẩm',
            qty: 0,
            revenue: 0,
          };
        }

        map[key].qty += qty;
        map[key].revenue += revenue;
      });
    });

    return Object.values(map).sort(
      (a, b) => b.revenue - a.revenue
    );
  }, [filteredOrders]);

  // ==========================================
  // DỮ LIỆU BIỂU ĐỒ
  // ==========================================

  const chartData = useMemo(() => {
    const map = {};

    if (period === 'day') {
      for (let hour = 8; hour <= 22; hour++) {
        map[hour] = 0;
      }

      filteredOrders.forEach((order) => {
        const hour = Number(order.hour);

        if (Number.isFinite(hour)) {
          map[hour] = (map[hour] || 0) + getOrderGross(order);
        }
      });

      return Object.entries(map).map(([hour, revenue]) => ({
        label: `${hour}h`,
        revenue,
      }));
    }

    filteredOrders.forEach((order) => {
      const key = getDateKey(order.date);

      if (!key) return;

      map[key] = (map[key] || 0) + getOrderGross(order);
    });

    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, revenue]) => ({
        label: key.slice(8, 10) + '/' + key.slice(5, 7),
        revenue,
      }));
  }, [filteredOrders, period]);

  const maxChartValue = Math.max(
    1,
    ...chartData.map((item) => item.revenue)
  );

  // ==========================================
  // THỐNG KÊ CA ĐÃ CHỐT
  // ==========================================

  const closedShiftCount = useMemo(() => {
    return (history || []).filter((item) => {
      if (item.status !== 'closed') return false;

      const dateKey = getDateKey(item.closedAt);

      if (!dateKey) return false;

      if (period === 'day') return dateKey === selectedDate;

      if (period === 'month') return dateKey.startsWith(selectedMonth);

      if (period === 'year') return dateKey.startsWith(selectedYear);

      if (period === 'range') {
        return dateKey >= fromDate && dateKey <= toDate;
      }

      return false;
    }).length;
  }, [
    history,
    period,
    selectedDate,
    selectedMonth,
    selectedYear,
    fromDate,
    toDate,
  ]);

  // ==========================================
  // BẢNG DOANH THU THEO NGÀY
  // ==========================================

  const dailyRows = useMemo(() => {
    const map = {};

    filteredOrders.forEach((order) => {
      const key = getDateKey(order.date);

      if (!key) return;

      if (!map[key]) {
        map[key] = {
          date: key,
          orders: 0,
          gross: 0,
          discount: 0,
        };
      }

      map[key].orders += 1;
      map[key].gross += getOrderGross(order);
      map[key].discount += Number(order.discount) || 0;
    });

    filteredReturns.forEach((item) => {
      const key = getDateKey(item.date);

      if (!key) return;

      if (!map[key]) {
        map[key] = {
          date: key,
          orders: 0,
          gross: 0,
          discount: 0,
        };
      }

      map[key].refund =
        (map[key].refund || 0) +
        (Number(item.amount) || 0);
    });

    return Object.values(map)
      .map((item) => ({
        ...item,
        refund: item.refund || 0,
        net:
          item.gross -
          item.discount -
          (item.refund || 0),
      }))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [filteredOrders, filteredReturns]);

  // ==========================================
  // GIAO DIỆN
  // ==========================================

  return (
    <div className="space-y-4">

      {/* BỘ LỌC THỜI GIAN */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <CalendarDays size={18} className="text-[#1766b1]" />

          <h2 className="text-sm font-bold text-slate-800">
            Thời gian báo cáo
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'day', label: 'Theo ngày' },
            { id: 'month', label: 'Theo tháng' },
            { id: 'year', label: 'Theo năm' },
            { id: 'range', label: 'Tùy chọn' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPeriod(item.id)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                period === item.id
                  ? 'border-[#1766b1] bg-[#1766b1] text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-blue-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          {period === 'day' && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          )}

          {period === 'month' && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          )}

          {period === 'year' && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
              {Array.from(
                { length: 8 },
                (_, index) => String(new Date().getFullYear() - index)
              ).map((year) => (
                <option key={year} value={year}>
                  Năm {year}
                </option>
              ))}
            </select>
          )}

          {period === 'range' && (
            <>
              <div>
                <label className="mb-1 block text-xs text-slate-500">
                  Từ ngày
                </label>

                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-500">
                  Đến ngày
                </label>

                <input
                  type="date"
                  value={toDate}
                  min={fromDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </>
          )}
        </div>

        <p className="mt-3 text-xs text-slate-500">
          {period === 'day' && `Ngày ${formatDate(selectedDate)}`}
          {period === 'month' && `Tháng ${selectedMonth}`}
          {period === 'year' && `Năm ${selectedYear}`}
          {period === 'range' &&
            `Từ ${formatDate(fromDate)} đến ${formatDate(toDate)}`}
        </p>
      </section>

      {/* TỔNG QUAN DOANH THU */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">
            Tổng quan doanh thu
          </h2>

          <span className="text-xs text-slate-500">
            {filteredOrders.length} hóa đơn
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <CardStat
            title="Doanh thu thực nhận"
            value={stats.netSales}
            subtitle="Sau giảm giá và hoàn tiền"
            icon={TrendingUp}
            color="green"
          />

          <CardStat
            title="Tổng tiền hàng"
            value={stats.grossSales}
            subtitle="Trước khi trừ giảm giá"
            icon={Banknote}
            color="blue"
          />

          <CardStat
            title="Tổng giảm giá"
            value={stats.totalDiscount}
            subtitle="Giảm giá trên hóa đơn"
            icon={ArrowUpRight}
            color="orange"
          />

          <CardStat
            title="Tổng hoàn tiền"
            value={stats.totalCustomerRefunds}
            subtitle={`${filteredReturns.length} phiếu hoàn tiền`}
            icon={RotateCcw}
            color="red"
          />
        </div>
      </section>

      {/* THANH TOÁN */}
      <section>
        <h2 className="mb-3 text-sm font-bold text-slate-800">
          Phân tích thanh toán
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <CardStat
            title="Tiền mặt thu vào"
            value={stats.cashSales}
            subtitle={`Hoàn tiền mặt: ${formatVND(stats.cashCustomerRefunds)}`}
            icon={Wallet}
            color="green"
          />

          <CardStat
            title="Chuyển khoản thu vào"
            value={stats.transferSales}
            subtitle={`Hoàn chuyển khoản: ${formatVND(stats.transferCustomerRefunds)}`}
            icon={CreditCard}
            color="purple"
          />

          <CardStat
            title="Tiền mặt thực nhận"
            value={stats.cashNet}
            subtitle="Tiền mặt sau hoàn tiền"
            icon={Banknote}
            color="blue"
          />

          <CardStat
            title="Chuyển khoản thực nhận"
            value={stats.transferNet}
            subtitle="Chuyển khoản sau hoàn tiền"
            icon={CreditCard}
            color="orange"
          />
        </div>
      </section>

      {/* THÔNG TIN GIAO DỊCH */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-slate-500">
            <Receipt size={17} />
            <span className="text-xs font-medium">Số hóa đơn</span>
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-800">
            {stats.orderCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-slate-500">
            <RotateCcw size={17} />
            <span className="text-xs font-medium">Phiếu hoàn tiền</span>
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-800">
            {filteredReturns.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-slate-500">
            <ShoppingBag size={17} />
            <span className="text-xs font-medium">Ca đã chốt</span>
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-800">
            {closedShiftCount}
          </p>
        </div>
      </section>

      {/* BIỂU ĐỒ DOANH THU */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800">
              Biểu đồ doanh thu
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {period === 'day'
                ? 'Doanh thu theo giờ'
                : 'Doanh thu theo ngày'}
            </p>
          </div>

          <BarChart3 size={20} className="text-[#1766b1]" />
        </div>

        {chartData.some((item) => item.revenue > 0) ? (
          <div className="flex h-52 items-end gap-1 overflow-x-auto border-b border-slate-100 pb-2">
            {chartData.map((item, index) => {
              const height = Math.max(
                3,
                (item.revenue / maxChartValue) * 100
              );

              return (
                <div
                  key={`${item.label}-${index}`}
                  className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                  title={`${item.label}: ${formatVND(item.revenue)}`}
                >
                  <div className="mb-1 hidden text-center text-[10px] text-slate-500 group-hover:block">
                    {formatVND(item.revenue)}
                  </div>

                  <div
                    className="w-full max-w-10 rounded-t-md bg-gradient-to-t from-[#1766b1] to-[#42a5f5] transition-all hover:opacity-80"
                    style={{ height: `${height}%` }}
                  />

                  <span className="mt-2 whitespace-nowrap text-[10px] text-slate-500">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex h-44 flex-col items-center justify-center text-slate-400">
            <BarChart3 size={32} className="mb-2 opacity-40" />
            <p className="text-sm">Chưa có dữ liệu doanh thu</p>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>Doanh thu trước hoàn tiền và giảm giá</span>
          <span className="font-semibold text-[#1766b1]">
            {formatVND(stats.grossSales)}
          </span>
        </div>
      </section>

      {/* SẢN PHẨM BÁN CHẠY */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">
            Sản phẩm bán chạy
          </h2>

          <span className="text-xs text-slate-400">
            Theo số lượng thực bán
          </span>
        </div>

        {topProducts.length > 0 ? (
          <div className="space-y-3">
            {topProducts.slice(0, 8).map((item, index) => {
              const maxRevenue = Math.max(
                1,
                ...topProducts.map((product) => product.revenue)
              );

              return (
                <div key={`${item.name}-${index}`}>
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="mr-2 text-xs font-bold text-[#1766b1]">
                        {index + 1}.
                      </span>

                      <span className="text-sm font-medium text-slate-700">
                        {item.name}
                      </span>

                      <span className="ml-2 text-xs text-slate-400">
                        x{item.qty}
                      </span>
                    </div>

                    <span className="shrink-0 text-xs font-semibold text-slate-700">
                      {formatVND(item.revenue)}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#2695d5]"
                      style={{
                        width: `${(item.revenue / maxRevenue) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-slate-400">
            Chưa có sản phẩm được bán trong thời gian này
          </p>
        )}
      </section>

      {/* BẢNG DOANH THU THEO NGÀY */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4">
          <h2 className="text-sm font-bold text-slate-800">
            Chi tiết doanh thu
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Tổng hợp hóa đơn và phiếu hoàn tiền theo ngày
          </p>
        </div>

        {dailyRows.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Ngày</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Hóa đơn
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Tiền hàng
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Giảm giá
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Hoàn tiền
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Thực nhận
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {dailyRows.map((item) => (
                  <tr
                    key={item.date}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-medium text-slate-700">
                      {formatDate(item.date)}
                    </td>

                    <td className="px-4 py-3 text-right text-slate-600">
                      {item.orders}
                    </td>

                    <td className="px-4 py-3 text-right text-slate-600">
                      {formatVND(item.gross)}
                    </td>

                    <td className="px-4 py-3 text-right text-orange-600">
                      {formatVND(item.discount)}
                    </td>

                    <td className="px-4 py-3 text-right text-rose-600">
                      {formatVND(item.refund)}
                    </td>

                    <td className="px-4 py-3 text-right font-bold text-emerald-700">
                      {formatVND(item.net)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-slate-400">
            Không có giao dịch trong khoảng thời gian đã chọn
          </div>
        )}
      </section>

      {/* CHÚ THÍCH */}
      <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-800">
        <p className="font-semibold">
          Cách tính doanh thu
        </p>

        <p className="mt-1">
          Doanh thu thực nhận = Tiền hàng − Giảm giá − Hoàn tiền.
        </p>

        <p>
          Tiền mặt và chuyển khoản được thống kê từ phương thức thanh toán trên hóa đơn, sau đó trừ khoản hoàn tiền tương ứng.
        </p>

        <p>
          Báo cáo lấy giao dịch từ hóa đơn và phiếu hoàn tiền, không cộng thêm số liệu doanh thu đã lưu trong lịch sử chốt ca.
        </p>
      </div>
    </div>
  );
}
