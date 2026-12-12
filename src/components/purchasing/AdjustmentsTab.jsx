import React from 'react';
import {
  ClipboardList,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

export default function AdjustmentsTab({
  stockAdjustments,
  inventory,
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Lịch sử điều chỉnh tồn kho
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Theo dõi các lần tăng hoặc giảm số lượng nguyên liệu
          </p>
        </div>

        <ClipboardList size={19} className="text-[#1766b1]" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
            <tr>
              <th className="px-4 py-3">Ngày</th>
              <th className="px-4 py-3">Nguyên liệu</th>
              <th className="px-4 py-3">Loại điều chỉnh</th>
              <th className="px-4 py-3 text-right">Số lượng</th>
              <th className="px-4 py-3">Lý do</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {stockAdjustments.map((record) => {
              const ingredient = inventory.find(
                (item) => item.id === record.ingredientId
              );

              const isDecrease = record.type === 'decrease';

              return (
                <tr
                  key={record.id}
                  className="transition hover:bg-blue-50/30"
                >
                  <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                    {record.date}
                  </td>

                  <td className="px-4 py-3 font-semibold text-slate-700">
                    {ingredient?.name || record.ingredientId}
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${
                        isDecrease
                          ? 'bg-rose-50 text-rose-600'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {isDecrease ? (
                        <TrendingDown size={13} />
                      ) : (
                        <TrendingUp size={13} />
                      )}
                      {isDecrease ? 'Giảm tồn' : 'Tăng tồn'}
                    </span>
                  </td>

                  <td
                    className={`whitespace-nowrap px-4 py-3 text-right font-bold ${
                      isDecrease
                        ? 'text-rose-600'
                        : 'text-emerald-700'
                    }`}
                  >
                    {isDecrease ? '-' : '+'}
                    {record.quantity}
                  </td>

                  <td className="px-4 py-3 text-slate-500">
                    {record.reason}
                  </td>
                </tr>
              );
            })}

            {!stockAdjustments.length && (
              <tr>
                <td colSpan="5" className="p-10 text-center">
                  <ClipboardList
                    size={30}
                    className="mx-auto mb-2 text-slate-300"
                  />
                  <p className="text-sm text-slate-400">
                    Chưa có lần điều chỉnh kho nào.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}