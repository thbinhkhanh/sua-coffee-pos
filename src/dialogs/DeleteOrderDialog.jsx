
import React from 'react';
import {
  Trash2,
  X,
  AlertTriangle,
  Receipt,
} from 'lucide-react';

import { formatVND } from '../utils/formatters';

export default function DeleteOrderDialog({
  open,
  order,
  onClose,
  onConfirm,
  deleting = false,
  customerReturns = [],
}) {
  if (!open || !order) return null;

  const items = Array.isArray(order.items) ? order.items : [];
  const payments = Array.isArray(order.payments)
    ? order.payments
    : [];

  const discount = Number(order.discount) || 0;

  const refunded = customerReturns
    .filter(r => String(r.orderId) === String(order.id))
    .reduce(
      (total, r) => total + (Number(r.amount) || 0),
      0
    );

  const gross = items.reduce(
    (total, item) =>
      total +
      (Number(item.unitPrice) || 0) *
      (Number(item.qty) || 0),
    0
  );

  const net = gross - discount - refunded;

  const totalQty = items.reduce(
    (total, item) => total + (Number(item.qty) || 0),
    0
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* Tiêu đề */}
        <div className="flex items-center justify-between border-b border-stone-200 p-4">
          <h3 className="flex items-center gap-2 font-bold text-stone-800">
            <AlertTriangle size={20} className="text-rose-600" />
            Xác nhận xóa hóa đơn
          </h3>

          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nội dung hóa đơn */}
        <div className="space-y-4 p-5">

          <div className="flex items-center gap-2 text-sm font-semibold text-stone-600">
            <Receipt size={17} />
            Thông tin hóa đơn
          </div>

          <div className="overflow-hidden rounded-xl border border-stone-200">

            {/* Mã đơn và giờ */}
            <div className="flex items-center justify-between gap-3 bg-stone-50 px-4 py-3">
              <div>
                <p className="text-sm font-extrabold text-amber-900">
                  {order.id}
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  {order.date || ''}
                </p>
              </div>

              <span className="text-sm font-medium text-stone-600">
                {order.time || '—'}
              </span>
            </div>

            {/* Danh sách món */}
            <div className="space-y-3 p-4">
              {items.map((item, index) => (
                <div
                  key={item.id || index}
                  className="flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-stone-800">
                      {item.name}
                    </p>

                    <p className="mt-1 text-xs text-stone-500">
                      Size {item.size || 'M'} × {item.qty}
                      {Number(item.returnedQty) > 0 && (
                        <span className="ml-2 text-rose-600">
                          (Đã trả {item.returnedQty})
                        </span>
                      )}
                    </p>
                  </div>

                  <p className="whitespace-nowrap text-sm font-medium text-stone-700">
                    {formatVND(
                      (Number(item.unitPrice) || 0) *
                      (Number(item.qty) || 0)
                    )}
                  </p>
                </div>
              ))}
            </div>

            {/* Thanh toán */}
            <div className="space-y-2 border-t border-stone-200 bg-stone-50 px-4 py-3">

              {payments.map((payment, index) => (
                <div
                  key={index}
                  className="flex justify-between gap-3 text-sm"
                >
                  <span className="font-semibold text-stone-700">
                    {payment.method === 'cash'
                      ? 'Tiền mặt'
                      : 'Chuyển khoản'}
                  </span>

                  <span className="font-bold text-stone-800">
                    {formatVND(payment.amount || 0)}
                  </span>
                </div>
              ))}

              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-emerald-700">
                    Giảm giá
                  </span>
                  <span className="font-semibold text-emerald-700">
                    -{formatVND(discount)}
                  </span>
                </div>
              )}

              {refunded > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-rose-600">
                    Đã hoàn khách
                  </span>
                  <span className="font-semibold text-rose-600">
                    -{formatVND(refunded)}
                  </span>
                </div>
              )}

              <div className="flex justify-between border-t border-stone-200 pt-2">
                <span className="text-sm font-bold text-stone-800">
                  Thực thu
                </span>

                <span className="text-base font-extrabold text-amber-800">
                  {formatVND(net)}
                </span>
              </div>
            </div>
          </div>

          {/* Cảnh báo */}
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
            <p className="text-sm font-semibold text-rose-700">
              Bạn có chắc chắn muốn xóa hóa đơn này?
            </p>

            <p className="mt-1 text-xs leading-relaxed text-rose-600">
              Hóa đơn và các phiếu hoàn tiền liên quan sẽ bị xóa.
              Doanh thu và số liệu thống kê sẽ được cập nhật lại.
              Thao tác này không thể hoàn tác.
            </p>
          </div>
        </div>

        {/* Nút thao tác */}
        <div className="flex justify-end gap-2 border-t border-stone-200 p-4">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={16} />
            {deleting ? 'Đang xóa...' : 'Xác nhận xóa'}
          </button>
        </div>

      </div>
    </div>
  );
}
