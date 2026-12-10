import { Banknote, BarChart3 } from 'lucide-react';
import { formatVND } from '../../../utils/formatters';
import { getNumber } from '../utils/reportHelpers';

export default function ShiftHistoryCharts({ history = [] }) {
  const validHistory = history.filter((item) => {
    const date = item.closedAt?.toDate ? item.closedAt.toDate() : new Date(item.closedAt);
    return !Number.isNaN(date.getTime());
  });

  const dailyMap = {};
  validHistory.forEach((item) => {
    const date = item.closedAt?.toDate ? item.closedAt.toDate() : new Date(item.closedAt);
    const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')].join('-');
    if (!dailyMap[key]) dailyMap[key] = { date: key, netSales: 0 };
    dailyMap[key].netSales += getNumber(item.netSales);
  });

  const dailyData = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
  const maxRevenue = Math.max(...dailyData.map((item) => item.netSales), 1);
  const totalCash = validHistory.reduce((sum, item) => sum + getNumber(item.cashSales), 0);
  const totalTransfer = validHistory.reduce((sum, item) => sum + getNumber(item.transferSales), 0);
  const totalPayment = totalCash + totalTransfer;
  const cashPercent = totalPayment ? (totalCash / totalPayment) * 100 : 0;
  const transferPercent = totalPayment ? (totalTransfer / totalPayment) * 100 : 0;
  const shortDate = (value) => {
    const [, month, day] = value.split('-');
    return `${day}/${month}`;
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800">Doanh thu theo ngày</h3>
            <p className="mt-1 text-xs text-slate-500">14 ngày gần nhất có dữ liệu</p>
          </div>
          <BarChart3 className="h-5 w-5 text-blue-600" />
        </div>
        {!dailyData.length ? (
          <div className="flex h-52 items-center justify-center text-sm text-slate-400">Chưa có dữ liệu lịch sử chốt ca</div>
        ) : (
          <>
            <div className="flex h-52 items-end gap-2 border-b border-slate-200 pb-2">
              {dailyData.map((item) => {
                const height = Math.max((item.netSales / maxRevenue) * 100, item.netSales > 0 ? 3 : 0);
                return (
                  <div key={item.date} title={`${shortDate(item.date)}: ${formatVND(item.netSales)}`}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                    <span className="max-w-full truncate text-[10px] text-slate-500">
                      {item.netSales > 0 ? `${Math.round(item.netSales / 1000)}k` : ''}
                    </span>
                    <div className="w-full max-w-10 rounded-t-md bg-blue-500" style={{ height: `${height}%` }} />
                    <span className="whitespace-nowrap text-[10px] text-slate-500">{shortDate(item.date)}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex justify-between text-xs text-slate-500">
              <span>Tổng doanh thu:</span>
              <strong className="text-blue-700">{formatVND(dailyData.reduce((sum, item) => sum + item.netSales, 0))}</strong>
            </div>
          </>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800">Cơ cấu thanh toán</h3>
            <p className="mt-1 text-xs text-slate-500">Tỷ lệ tiền mặt và chuyển khoản</p>
          </div>
          <Banknote className="h-5 w-5 text-emerald-600" />
        </div>
        {!totalPayment ? (
          <div className="flex h-52 items-center justify-center text-sm text-slate-400">Chưa có dữ liệu thanh toán</div>
        ) : (
          <div className="flex min-h-52 flex-col items-center justify-center gap-6 sm:flex-row">
            <div className="relative h-44 w-44 shrink-0">
              <div className="h-full w-full rounded-full" style={{ background: `conic-gradient(#10b981 0% ${cashPercent}%, #3b82f6 ${cashPercent}% 100%)` }} />
              <div className="absolute inset-0 m-auto flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white shadow-inner">
                <span className="text-xs text-slate-500">Tổng thanh toán</span>
                <strong className="px-1 text-center text-sm text-slate-800">{formatVND(totalPayment)}</strong>
              </div>
            </div>
            <div className="w-full flex-1 space-y-5">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-600"><span className="h-3 w-3 rounded-full bg-emerald-500" />Tiền mặt</span>
                  <strong className="text-emerald-700">{cashPercent.toFixed(1)}%</strong>
                </div>
                <p className="mt-1 pl-5 font-bold text-slate-800">{formatVND(totalCash)}</p>
              </div>
              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-600"><span className="h-3 w-3 rounded-full bg-blue-500" />Chuyển khoản</span>
                  <strong className="text-blue-700">{transferPercent.toFixed(1)}%</strong>
                </div>
                <p className="mt-1 pl-5 font-bold text-slate-800">{formatVND(totalTransfer)}</p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
