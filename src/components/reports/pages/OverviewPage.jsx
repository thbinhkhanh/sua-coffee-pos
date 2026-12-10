import { Banknote, BarChart3, Calculator, TrendingUp } from 'lucide-react';
import { formatVND } from '../../../utils/formatters';
import SummaryCard from '../components/SummaryCard';

export default function OverviewPage({ s }) {
  const m = s.shiftMetrics || s.metrics || {};
  const hourlyData = s.reportStats?.hourlyData || [];
  const topProducts = (s.reportStats?.topProducts || []).slice(0, 5);
  const hourlyMax = s.reportStats?.maxHourly || Math.max(...hourlyData.map((d) => Number(d.revenue) || 0), 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Doanh thu thuần trong ca" value={formatVND(m.netSales)} icon={TrendingUp} />
        <SummaryCard label="Số hóa đơn trong ca" value={m.orderCount || 0} icon={BarChart3} />
        <SummaryCard label="Thu tiền mặt trong ca" value={formatVND(m.cashSales)} icon={Banknote} />
        <SummaryCard label="Thu chuyển khoản trong ca" value={formatVND(m.transferSales)} icon={Calculator} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-800">
            <TrendingUp size={19} className="text-[#1766b1]" /> Doanh thu theo khung giờ
          </h2>
          {hourlyData.length ? (
            <div className="space-y-3">
              {hourlyData.map((d) => {
                const percent = hourlyMax > 0 ? Math.min((d.revenue / hourlyMax) * 100, 100) : 0;
                return (
                  <div key={d.hour} className="grid grid-cols-[45px_minmax(0,1fr)_105px] items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-600">{d.hour}</span>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-[#1766b1]" style={{ width: `${percent}%` }} />
                    </div>
                    <b className="text-right tabular-nums text-slate-700">{formatVND(d.revenue)}</b>
                  </div>
                );
              })}
            </div>
          ) : <p className="py-8 text-center text-sm text-slate-400">Chưa có dữ liệu doanh thu.</p>}
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-800">
              <BarChart3 size={19} className="text-[#1766b1]" /> Top 5 món bán chạy
            </h2>
          </div>
          <div className="overflow-x-auto px-4">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                <tr><th className="py-3">Thức uống</th><th className="py-3 text-right">Số lượng</th><th className="py-3 text-right">Doanh thu</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topProducts.map((p, i) => (
                  <tr key={p.name}>
                    <td className="py-2.5 font-medium text-slate-700"><span className="mr-2 text-xs font-bold text-[#1766b1]">#{i + 1}</span>{p.name}</td>
                    <td className="py-2.5 text-right tabular-nums text-slate-600">{p.qty}</td>
                    <td className="whitespace-nowrap py-2.5 text-right font-semibold tabular-nums text-slate-800">{formatVND(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!topProducts.length && <p className="py-8 text-center text-sm text-slate-400">Chưa có dữ liệu.</p>}
          </div>
        </section>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
        <div>
          <p className="text-sm font-bold text-slate-800">Trạng thái ca làm việc</p>
          <p className="mt-1 text-xs text-slate-600">{s.shiftClosed ? 'Ca hiện tại đã được chốt.' : 'Ca hiện tại đang hoạt động.'}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${s.shiftClosed ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
          {s.shiftClosed ? 'Đã chốt ca' : 'Đang hoạt động'}
        </span>
      </section>
    </div>
  );
}
