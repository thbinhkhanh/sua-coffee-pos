import { History } from 'lucide-react';
import { formatVND } from '../../../utils/formatters';
import { formatDateTime, getNumber } from '../utils/reportHelpers';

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

export default function HistoryItem({ item }) {
  const difference = getNumber(item.cashDifference);

  return (
    <details className="group rounded-xl border border-slate-200 bg-white">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <History size={19} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-800">Ca {item.id}</p>
            <p className="mt-0.5 text-xs text-slate-500">{formatDateTime(item.closedAt)}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold tabular-nums text-slate-800">
            {formatVND(getNumber(item.actualCashCounted))}
          </p>
          <p className={`mt-0.5 text-xs font-semibold ${
            difference > 0 ? 'text-sky-600' : difference < 0 ? 'text-rose-600' : 'text-emerald-600'
          }`}>
            {difference > 0 ? '+' : ''}{formatVND(difference)}
          </p>
        </div>
      </summary>

      <div className="grid grid-cols-1 gap-3 border-t border-slate-100 bg-slate-50/70 p-3 sm:grid-cols-2 lg:grid-cols-3">
        <HistoryValue label="Tiền đầu ca" value={item.openingCash} />
        <HistoryValue label="Thu tiền mặt" value={item.cashSales} />
        <HistoryValue label="Thu chuyển khoản" value={item.transferSales} />
        <HistoryValue label="Hoàn tiền mặt" value={item.cashCustomerRefunds} />
        <HistoryValue label="Chi trả nhà cung cấp từ két" value={item.cashPaidToSuppliersFromShift} />
        <HistoryValue label="Tiền dự kiến" value={item.expectedCashInDrawer} />
        <HistoryValue label="Tiền thực đếm" value={item.actualCashCounted} />
        <HistoryValue label="Doanh thu thuần" value={item.netSales} />
        <HistoryValue label="Số hóa đơn" value={item.orderCount} isMoney={false} />
        <HistoryValue label="Doanh thu trước giảm giá" value={item.grossSales} />
        <HistoryValue label="Tổng giảm giá" value={item.totalDiscount} />
        <HistoryValue label="Tổng hoàn tiền khách" value={item.totalCustomerRefunds} />
      </div>
      <div className="border-t border-slate-100 px-3 py-2 text-xs text-slate-500">
        Bắt đầu: {formatDateTime(item.startedAt)} <span className="mx-2">•</span>
        Chốt: {formatDateTime(item.closedAt)}
      </div>
    </details>
  );
}
