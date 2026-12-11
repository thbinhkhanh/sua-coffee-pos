import { useMemo, useState } from 'react';
import { History, Search } from 'lucide-react';
import HistoryItem from '../components/HistoryItem';
import { getDateKey } from '../utils/reportHelpers';

export default function ShiftHistoryPage({ history = [] }) {
  const [month, setMonth] = useState('');
  const [keyword, setKeyword] = useState('');

  const items = useMemo(() => history.filter((item) => {
    const dateKey = getDateKey(item.closedAt);
    const matchMonth = !month || dateKey.startsWith(month);
    const matchKeyword = !keyword || String(item.id || '').toLowerCase().includes(keyword.toLowerCase());
    return matchMonth && matchKeyword;
  }), [history, month, keyword]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]"><History size={19} /></div><div><h2 className="text-base font-bold text-slate-800">Lịch sử chốt ca</h2><p className="text-xs text-slate-500">{history.length} ca đã được lưu</p></div></div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1766b1]">{items.length} kết quả</span>
      </div>
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 sm:gap-3">
        <label className="text-xs font-semibold text-slate-600">Lọc theo tháng<input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" /></label>
        <label className="text-xs font-semibold text-slate-600">Tìm mã ca<div className="relative mt-1.5"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Nhập mã ca..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm font-normal outline-none focus:border-[#1766b1]" /></div></label>
      </div>
      {items.length ? <div className="space-y-2">{items.map((item, index) => <HistoryItem key={item.id || index} item={item} />)}</div> : <div className="rounded-xl border border-dashed border-slate-200 bg-white py-12 text-center"><History size={28} className="mx-auto text-slate-300" /><p className="mt-2 text-sm font-medium text-slate-500">Không tìm thấy lịch sử chốt ca.</p></div>}
    </section>
  );
}
