
import { useState } from 'react';
import {
  ChartNoAxesCombined,
  History,
  LayoutDashboard,
  Wallet,
  PieChart,
} from 'lucide-react';

import OverviewPage from './pages/OverviewPage';
import RevenueReportPage from './pages/RevenueReportPage';
import ShiftClosingPage from './pages/ShiftClosingPage';
import ShiftHistoryPage from './pages/ShiftHistoryPage';
import AnalyticsPage from './pages/AnalyticsPage';

const tabs = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'revenue', label: 'Doanh thu', icon: ChartNoAxesCombined },
  { id: 'closing', label: 'Chốt ca', icon: Wallet },
  { id: 'history', label: 'Lịch sử ca', icon: History },
  { id: 'analytics', label: 'Phân tích', icon: PieChart },
];

export default function ReportsPage({ s = {} }) {
  const [activeTab, setActiveTab] = useState('overview');

  const history = s.shiftHistory || [];
  const orders = s.orders || [];

  const renderPage = () => {
    switch (activeTab) {
      case 'revenue':
        return (
          <RevenueReportPage
            history={history}
            orders={orders}
          />
        );

      case 'closing':
        return <ShiftClosingPage s={s} />;

      case 'history':
        return <ShiftHistoryPage history={history} />;

      case 'analytics':
        return (
          <AnalyticsPage
            history={history}
            orders={orders}
          />
        );

      case 'overview':
      default:
        return <OverviewPage s={s} />;
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4">
      <header className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-slate-800">
              Báo cáo kinh doanh
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Theo dõi doanh thu, quản lý ca và kiểm soát tiền mặt
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              s.shiftClosed
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-blue-50 text-[#1766b1]'
            }`}
          >
            {s.shiftClosed ? 'Ca đã chốt' : 'Ca đang hoạt động'}
          </span>
        </div>

        <nav className="flex gap-2 overflow-x-auto pb-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                activeTab === id
                  ? 'border-[#1766b1] bg-[#1766b1] text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>
      </header>

      {renderPage()}
    </div>
  );
}
