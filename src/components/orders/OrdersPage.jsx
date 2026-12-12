
import React, { useState } from 'react';

import {
  Receipt,
  RotateCcw,
  Trash2,
  TrendingUp,
  Wallet,
  Banknote,
  CalendarClock,
  Utensils,
  ShoppingBag,
  Clock,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';

import { formatVND } from '../../utils/formatters';
import DeleteOrderDialog from '../../dialogs/DeleteOrderDialog';
import CollectPaymentDialog from './CollectPaymentDialog';

function KPI({ label, value, tone, Icon }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs transition hover:shadow-md sm:rounded-2xl sm:p-4 sm:shadow-sm">
      <div className="flex items-start justify-between gap-1.5 sm:items-center sm:gap-3">
        <p className="text-[10px] font-bold uppercase leading-tight tracking-tight text-slate-500 sm:text-xs sm:font-semibold sm:leading-normal sm:tracking-wide">
          {label}
        </p>

        <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1766b1] sm:flex">
          <Icon size={19} />
        </div>
      </div>

      <p
        className={`mt-1.5 truncate text-sm font-black tracking-tight sm:mt-2 sm:text-2xl sm:font-extrabold ${tone}`}
      >
        {value}
      </p>
    </div>
  );
}

// Tổng tiền thực tế đã thu từ các phương thức thanh toán
const getPaidAmount = (order) => {
  if (order.paidAmount !== undefined && order.paidAmount !== null) {
    return Math.max(0, Number(order.paidAmount) || 0);
  }

  const payments = Array.isArray(order.payments)
    ? order.payments
    : [];

  return payments.reduce(
    (total, payment) =>
      total + (Number(payment.amount) || 0),
    0
  );
};

// Trạng thái thanh toán, hỗ trợ cả dữ liệu cũ
const isOrderPaid = (order) => {
  if (order.paymentStatus) {
    return order.paymentStatus === 'paid';
  }

  if (order.status) {
    return order.status === 'paid';
  }

  return getPaidAmount(order) > 0;
};

// Giá trị còn phải thanh toán
const getDebtAmount = (order, total) => {
  if (order.debtAmount !== undefined && order.debtAmount !== null) {
    return Math.max(0, Number(order.debtAmount) || 0);
  }

  return Math.max(0, total - getPaidAmount(order));
};

export default function OrdersPage({ s }) {
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Hóa đơn đang được mở dialog thu tiền
  const [orderToCollect, setOrderToCollect] = useState(null);
  const [collecting, setCollecting] = useState(false);

  const orders = Array.isArray(s.orders) ? s.orders : [];

  const customerReturns = Array.isArray(s.customerReturns)
    ? s.customerReturns
    : [];

  // =========================
  // TÍNH TOÁN DOANH THU
  // =========================

  const paidOrders = orders.filter(isOrderPaid);

  const grossSales = paidOrders.reduce((total, o) => {
    const items = Array.isArray(o.items) ? o.items : [];

    return total + items.reduce(
      (sum, item) =>
        sum +
        (Number(item.unitPrice) || 0) *
        (Number(item.qty) || 0),
      0
    );
  }, 0);

  const totalDiscounts = paidOrders.reduce(
    (total, o) => total + (Number(o.discount) || 0),
    0
  );

  const totalCustomerRefunds = customerReturns.reduce(
    (total, r) => total + (Number(r.amount) || 0),
    0
  );

  const netSales =
    grossSales - totalDiscounts - totalCustomerRefunds;

  const metrics = {
    grossSales,
    totalCustomerRefunds,
    netSales,
  };

  // =========================
  // DIALOG THU TIỀN
  // =========================

  const handleOpenCollectDialog = (order) => {
    if (!order || isOrderPaid(order)) return;

    setOrderToCollect(order);
  };

  const handleCloseCollectDialog = () => {
    if (collecting) return;

    setOrderToCollect(null);
  };

  const handleConfirmCollectPayment = async (payload) => {
    if (!payload || collecting) return;

    if (typeof s.handleCollectOrderPayment !== 'function') {
      alert(
        'Chưa cấu hình hàm handleCollectOrderPayment trong useCoffeeShop.js!'
      );
      return;
    }

    setCollecting(true);

    try {
      await s.handleCollectOrderPayment(payload);
      setOrderToCollect(null);
    } catch (error) {
      console.error('Lỗi thu tiền hóa đơn:', error);
    } finally {
      setCollecting(false);
    }
  };

  // =========================
  // DIALOG XÓA HÓA ĐƠN
  // =========================

  const handleOpenDeleteDialog = (order) => {
    setOrderToDelete(order);
  };

  const handleCloseDeleteDialog = () => {
    if (deleting) return;
    setOrderToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!orderToDelete || deleting) return;

    if (typeof s.handleDeleteOrder !== 'function') {
      alert('Chưa cấu hình hàm xóa hóa đơn trong useCoffeeShop.js!');
      return;
    }

    const order = orderToDelete;

    setOrderToDelete(null);
    setDeleting(true);

    try {
      await s.handleDeleteOrder(order);
    } catch (error) {
      console.error('Lỗi xóa hóa đơn:', error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="space-y-3 sm:space-y-5">

        {/* KPI DOANH THU */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <KPI
            label="Doanh thu gộp"
            value={formatVND(metrics.grossSales)}
            tone="text-slate-800"
            Icon={TrendingUp}
          />

          <KPI
            label="Hoàn trả khách"
            value={`-${formatVND(metrics.totalCustomerRefunds)}`}
            tone="text-rose-600"
            Icon={RotateCcw}
          />

          <KPI
            label="Doanh thu thuần"
            value={formatVND(metrics.netSales)}
            tone="text-emerald-700"
            Icon={Wallet}
          />
        </div>

        {/* LỊCH SỬ HÓA ĐƠN */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1766b1]">
                <Receipt size={19} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Lịch sử hóa đơn bán hàng
                </h2>

                <p className="mt-0.5 text-xs text-slate-400">
                  {orders.length} hóa đơn
                  {' · '}
                  {orders.filter(o => !isOrderPaid(o)).length} chưa thanh toán
                </p>
              </div>
            </div>

            <span className="text-xs text-slate-500">
              Chọn trả hàng nếu khách đổi hoặc trả món
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
                <tr>
                  {[
                    'Mã đơn',
                    'Giờ',
                    'Bàn / phục vụ',
                    'Chi tiết món',
                    'Thanh toán',
                    'Thực thu',
                    'Thao tác',
                  ].map(x => (
                    <th
                      key={x}
                      className="whitespace-nowrap px-4 py-3"
                    >
                      {x}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center"
                    >
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-300">
                        <Receipt size={25} />
                      </div>

                      <p className="mt-3 text-sm font-semibold text-slate-500">
                        Chưa có hóa đơn bán hàng
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Hóa đơn sẽ xuất hiện sau khi tạo đơn hàng
                      </p>
                    </td>
                  </tr>
                ) : (
                  orders.map(o => {
                    const items = Array.isArray(o.items)
                      ? o.items
                      : [];

                    const payments = Array.isArray(o.payments)
                      ? o.payments
                      : [];

                    const gross = items.reduce(
                      (total, item) =>
                        total +
                        (Number(item.unitPrice) || 0) *
                        (Number(item.qty) || 0),
                      0
                    );

                    const discount = Number(o.discount) || 0;

                    const refunded = customerReturns
                      .filter(
                        r => String(r.orderId) === String(o.id)
                      )
                      .reduce(
                        (total, r) =>
                          total + (Number(r.amount) || 0),
                        0
                      );

                    const orderTotal = Math.max(0, gross - discount);

                    const paid = isOrderPaid(o);
                    const paidAmount = getPaidAmount(o);
                    const debtAmount = getDebtAmount(o, orderTotal);

                    const actualCollected = Math.max(
                      0,
                      paidAmount - refunded
                    );

                    const orderType =
                      o.orderType === 'takeaway'
                        ? 'takeaway'
                        : 'dine_in';

                    const returned = items.some(
                      i => Number(i.returnedQty) > 0
                    );

                    return (
                      <tr
                        key={o.id}
                        className="transition hover:bg-blue-50/30"
                      >

                        {/* MÃ ĐƠN */}
                        <td className="whitespace-nowrap px-4 py-3">
                          <p className="font-bold text-[#1766b1]">
                            {o.id}
                          </p>

                          {returned && (
                            <span className="mt-1 inline-flex rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
                              Có hoàn trả
                            </span>
                          )}
                        </td>

                        {/* GIỜ */}
                        <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                          <div className="flex items-center gap-1.5">
                            <CalendarClock
                              size={14}
                              className="text-slate-400"
                            />
                            {o.time || '—'}
                          </div>
                        </td>

                        {/* BÀN / PHỤC VỤ */}
                        <td className="whitespace-nowrap px-4 py-3">
                          {orderType === 'takeaway' ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-600">
                              <ShoppingBag size={14} />
                              Mang đi
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-[#1766b1]">
                              <Utensils size={14} />
                              Bàn {o.tableNumber || '01'}
                            </span>
                          )}
                        </td>

                        {/* CHI TIẾT MÓN */}
                        <td className="min-w-64 px-4 py-3">
                          <ul className="space-y-1">
                            {items.map((i, index) => (
                              <li
                                key={i.id || index}
                                className="text-slate-700"
                              >
                                <span className="font-medium">
                                  {i.name}
                                </span>

                                <span className="text-slate-500">
                                  {' '}({i.size || 'M'}) × {i.qty}
                                </span>

                                {Number(i.returnedQty) > 0 && (
                                  <span className="ml-1 text-xs font-semibold text-rose-600">
                                    (Đã trả {i.returnedQty})
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>

                          {discount > 0 && (
                            <p className="mt-1.5 text-xs font-medium text-emerald-700">
                              Giảm giá: -{formatVND(discount)}
                            </p>
                          )}

                          {refunded > 0 && (
                            <p className="mt-1 text-xs font-medium text-rose-600">
                              Đã hoàn khách: -{formatVND(refunded)}
                            </p>
                          )}
                        </td>

                        {/* TRẠNG THÁI THANH TOÁN */}
                        <td className="min-w-48 px-4 py-3">
                          <div className="space-y-2">

                            <span
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                                paid
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'border border-amber-200 bg-amber-50 text-amber-700'
                              }`}
                            >
                              {paid ? (
                                <CheckCircle2 size={14} />
                              ) : (
                                <Clock size={14} />
                              )}

                              {paid ? 'Đã thanh toán' : 'Chưa thanh toán'}
                            </span>

                            {payments.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {payments.map((p, i) => (
                                  <span
                                    key={i}
                                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${
                                      p.method === 'cash'
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-sky-50 text-sky-700'
                                    }`}
                                  >
                                    {p.method === 'cash' ? (
                                      <Banknote size={12} />
                                    ) : (
                                      <Wallet size={12} />
                                    )}

                                    {p.method === 'cash' ? 'Tiền mặt' : 'CK'}:
                                    {' '}
                                    {formatVND(p.amount || 0)}
                                  </span>
                                ))}
                              </div>
                            )}

                            {!paid && (
                              <div className="text-xs">
                                <p className="font-semibold text-slate-500">
                                  Đã thu: {formatVND(paidAmount)}
                                </p>

                                <p className="mt-0.5 font-bold text-amber-700">
                                  Còn nợ: {formatVND(debtAmount)}
                                </p>
                              </div>
                            )}
                          </div>
                        </td>

                        {/* THỰC THU */}
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <span
                            className={`font-bold ${
                              actualCollected < 0
                                ? 'text-rose-600'
                                : 'text-slate-800'
                            }`}
                          >
                            {formatVND(actualCollected)}
                          </span>

                          {refunded > 0 && (
                            <p className="mt-1 text-[11px] font-medium text-rose-600">
                              Đã hoàn: {formatVND(refunded)}
                            </p>
                          )}
                        </td>

                        {/* THAO TÁC */}
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">

                            {/* THANH TOÁN - CHỈ HIỆN VỚI ĐƠN CHƯA THANH TOÁN */}
                            {!paid && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenCollectDialog(o)
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1766b1] transition hover:border-blue-300 hover:bg-blue-100"
                              >
                                <CreditCard size={14} />
                                Thanh toán
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                s.openCustomerReturnModal(o)
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                            >
                              <RotateCcw size={14} />
                              Trả hàng
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleOpenDeleteDialog(o)
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                              title="Xóa hóa đơn"
                            >
                              <Trash2 size={14} />
                              Xóa
                            </button>

                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}

              </tbody>
            </table>
          </div>
        </div>

        {/* LỊCH SỬ HOÀN TIỀN */}
        {customerReturns.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-rose-100 bg-rose-50/60 px-4 py-3.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-rose-600">
                <RotateCcw size={18} />
              </div>

              <div>
                <h2 className="text-base font-bold text-rose-900">
                  Lịch sử hoàn tiền khách hàng
                </h2>

                <p className="mt-0.5 text-xs text-rose-500">
                  {customerReturns.length} phiếu hoàn tiền
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">

                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
                  <tr>
                    {[
                      'Mã phiếu trả',
                      'Đơn gốc',
                      'Món hoàn trả',
                      'Lý do',
                      'Hình thức hoàn',
                      'Tiền hoàn lại',
                    ].map(x => (
                      <th
                        key={x}
                        className="whitespace-nowrap px-4 py-3"
                      >
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {customerReturns.map(r => (
                    <tr
                      key={r.id}
                      className="transition hover:bg-rose-50/30"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-bold text-rose-700">
                        {r.id}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-medium text-[#1766b1]">
                        {r.orderId}
                      </td>

                      <td className="px-4 py-3 text-slate-700">
                        {r.itemsText}
                      </td>

                      <td className="px-4 py-3 text-slate-600">
                        {r.reason}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {r.method === 'cash'
                          ? 'Tiền mặt từ két'
                          : 'Chuyển khoản'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-rose-700">
                        -{formatVND(r.amount || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          </div>
        )}

      </div>

      {/* DIALOG THU TIỀN HÓA ĐƠN */}
      <CollectPaymentDialog
        open={!!orderToCollect}
        order={orderToCollect}
        saving={collecting}
        onClose={handleCloseCollectDialog}
        onConfirm={handleConfirmCollectPayment}
      />

      {/* DIALOG XÁC NHẬN XÓA */}
      <DeleteOrderDialog
        open={!!orderToDelete}
        order={orderToDelete}
        customerReturns={customerReturns}
        deleting={deleting}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
