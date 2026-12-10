import ShiftHistoryCharts from '../components/ShiftHistoryCharts';

export default function AnalyticsPage({ history = [] }) {
  return (
    <div className="space-y-4">
      <div><h2 className="text-base font-bold text-slate-800">Phân tích hoạt động kinh doanh</h2><p className="mt-1 text-xs text-slate-500">Biểu đồ dựa trên dữ liệu các ca đã chốt.</p></div>
      <ShiftHistoryCharts history={history} />
    </div>
  );
}
