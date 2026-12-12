import React, { useState } from 'react';
import {
  Plus,
  ClipboardList,
  RotateCcw,
  Package,
  Settings,
  AlertTriangle,
  Warehouse,
  CalendarDays,
  Truck,
} from 'lucide-react';

import { formatVND } from '../../utils/formatters';
import IngredientManager from './IngredientManager';

function KPI({ icon: Icon, label, value, description, tone = 'blue' }) {
  const tones = {
    blue: {
      icon: 'bg-blue-50 text-[#1766b1]',
      value: 'text-slate-800',
    },
    rose: {
      icon: 'bg-rose-50 text-rose-600',
      value: 'text-rose-600',
    },
    emerald: {
      icon: 'bg-emerald-50 text-emerald-700',
      value: 'text-slate-800',
    },
  };

  const style = tones[tone];

  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs sm:rounded-2xl sm:p-4 sm:shadow-sm">
      <div className="flex items-center justify-between gap-1.5 sm:gap-3">
        <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl ${style.icon}`}>
          <Icon size={15} className="sm:h-[19px] sm:w-[19px]" />
        </div>
        <span className="hidden truncate text-xs font-medium text-slate-400 sm:inline">
          {description}
        </span>
      </div>

      <p className="mt-2 truncate text-[10px] font-bold uppercase leading-tight tracking-tight text-slate-500 sm:mt-3 sm:text-sm sm:font-medium sm:normal-case sm:tracking-normal">
        {label}
      </p>
      <p className={`mt-1 truncate text-base font-black tracking-tight sm:text-2xl sm:font-bold ${style.value}`}>
        {value}
      </p>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, action }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
          <Icon size={17} />
        </div>
        <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      </div>
      {action}
    </div>
  );
}

function EmptyRow({ colSpan, children }) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-4 py-10 text-center text-sm text-slate-400"
      >
        {children}
      </td>
    </tr>
  );
}

export default function PurchasingPage({ s }) {
  const [showIngredientManager, setShowIngredientManager] = useState(false);

  const inventory = s.inventory || [];
  const purchaseOrders = s.purchaseOrders || [];
  const suppliers = s.suppliers || [];
  const supplierReturns = s.supplierReturns || [];

  // Chỉ hiển thị nguyên liệu đã thực sự phát sinh nhập hàng.
  const activeInventory = inventory.filter(
    (item) =>
      item.active !== false &&
      Number(item.imported || 0) > 0
  );

  const lowStockItems = activeInventory.filter(
    (item) =>
      Number(item.quantity) <= Number(item.minStock || 0)
  );

  return (
    <>
      <div className="space-y-3 bg-slate-50/50 sm:space-y-5">

        {/* HEADER */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1766b1]">
                <Warehouse size={22} />
              </div>

              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-800 sm:text-lg">
                  Quản lý nhập hàng & xuất trả đại lý
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Theo dõi sản phẩm, phiếu nhập và công nợ nhà cung cấp
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                onClick={() => setShowIngredientManager(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#1766b1]"
              >
                <Settings size={17} />
                Quản lý kho
              </button>

              <button
                onClick={() => s.setIsNewPOOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#1766b1]"
              >
                <Plus size={17} />
                Nhập hàng
              </button>
            </div>
          </div>

          <div className="h-1 bg-gradient-to-r from-[#123b70] via-[#1766b1] to-[#2695d5]" />
        </div>

        {/* TỔNG QUAN */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <KPI
            icon={Package}
            label="Tổng sản phẩm"
            value={activeInventory.length}
            description="Đang quản lý"
            tone="blue"
          />

          <KPI
            icon={AlertTriangle}
            label="Sản phẩm sắp hết"
            value={lowStockItems.length}
            description="Cần kiểm tra"
            tone="rose"
          />

          <KPI
            icon={ClipboardList}
            label="Số phiếu nhập"
            value={purchaseOrders.length}
            description="Tổng phiếu"
            tone="emerald"
          />
        </div>

        {/* CẢNH BÁO TỒN KHO */}
        {lowStockItems.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-rose-100 bg-rose-50/70 px-4 py-3">
              <AlertTriangle size={17} className="text-rose-600" />
              <h3 className="text-sm font-bold text-rose-700">
                Sản phẩm tồn kho thấp
              </h3>
              <span className="ml-auto rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-700">
                {lowStockItems.length} sản phẩm
              </span>
            </div>

            <div className="flex flex-wrap gap-2 p-3">
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 rounded-lg border border-rose-100 bg-rose-50/50 px-3 py-2"
                >
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  <span className="text-xs font-medium text-slate-700">
                    {item.name}
                  </span>
                  <span className="text-xs font-bold text-rose-600">
                    {item.quantity} {item.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BẢNG TỒN KHO */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <SectionHeader
            icon={Package}
            title="Tình trạng tồn kho"
            action={
              <button
                onClick={() => setShowIngredientManager(true)}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#1766b1] transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#123b70]"
              >
                Quản lý sản phẩm
              </button>
            }
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-4 py-3">Sản phẩm</th>
                  <th className="px-4 py-3 text-right">Tổng nhập</th>
                  <th className="px-4 py-3 text-right">Đã trả</th>
                  <th className="px-4 py-3 text-right">Tồn hiện tại</th>
                  <th className="px-4 py-3 text-right">Giá nhập</th>
                  <th className="px-4 py-3 text-right">Giá trị tồn</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {activeInventory.map((item) => {
                  const isLow =
                    Number(item.quantity) <= Number(item.minStock || 0);

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-blue-50/30"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                            <Package size={15} />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                              Đơn vị: {item.unit}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-600">
                        {item.imported} {item.unit}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right text-rose-600">
                        {item.returned} {item.unit}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <span className={`font-bold ${
                          isLow ? 'text-rose-600' : 'text-emerald-700'
                        }`}>
                          {item.quantity} {item.unit}
                        </span>
                        {isLow && (
                          <p className="mt-0.5 text-[10px] font-semibold text-rose-500">
                            Tồn thấp
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-600">
                        {formatVND(item.defaultPrice)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-800">
                        {formatVND(item.stockValue)}
                      </td>
                    </tr>
                  );
                })}

                {!activeInventory.length && (
                  <EmptyRow colSpan={6}>
                    Chưa có sản phẩm phát sinh nhập hàng.
                  </EmptyRow>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-2.5">
            <p className="text-xs text-slate-400">
              Đang hiển thị {activeInventory.length} sản phẩn đã nhập hàng
            </p>
          </div>
        </div>

        {/* DANH SÁCH PHIẾU NHẬP */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <SectionHeader
            icon={ClipboardList}
            title="Danh sách phiếu nhập hàng từ đại lý"
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                <tr>
                  {[
                    'Mã phiếu nhập',
                    'Ngày nhập',
                    'Đại lý / Nhà cung cấp',
                    'Hàng hóa nhập',
                    'Tổng tiền nhập',
                    'Thao tác',
                  ].map((item) => (
                    <th key={item} className="whitespace-nowrap px-4 py-3">
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {purchaseOrders.map((po) => {
                  const supplier = suppliers.find(
                    (item) => item.id === po.supplierId
                  );

                  const total = (po.items || []).reduce(
                    (sum, item) => sum + item.qty * item.unitPrice,
                    0
                  );

                  return (
                    <tr
                      key={po.id}
                      className="transition hover:bg-blue-50/30"
                    >
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-bold text-[#1766b1]">
                          {po.id}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={13} className="text-slate-400" />
                          {po.date}
                        </span>
                      </td>

                      <td className="min-w-48 px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                            <Truck size={15} />
                          </div>
                          <span className="font-medium text-slate-700">
                            {supplier?.name || po.supplierName || 'Nhà cung cấp'}
                          </span>
                        </div>
                      </td>

                      <td className="min-w-72 px-4 py-3">
                        <ul className="space-y-1.5">
                          {(po.items || []).map((item) => (
                            <li
                              key={item.id}
                              className="text-xs text-slate-600"
                            >
                              <span>{item.name}</span>
                              <span className="mx-1 text-slate-300">·</span>
                              <b className="text-slate-700">x{item.qty}</b>
                              <span className="ml-1 text-slate-400">
                                ({formatVND(item.unitPrice)})
                              </span>

                              {item.returnedQty > 0 && (
                                <span className="ml-1.5 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600">
                                  Đã trả: {item.returnedQty}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-800">
                        {formatVND(total)}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => s.openPOReturnModal(po)}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <RotateCcw size={14} />
                          Trả hàng đại lý
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {!purchaseOrders.length && (
                  <EmptyRow colSpan={6}>
                    Chưa có phiếu nhập hàng.
                  </EmptyRow>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* LỊCH SỬ TRẢ HÀNG */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <SectionHeader
            icon={RotateCcw}
            title="Lịch sử xuất trả hàng cho đại lý"
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                <tr>
                  {[
                    'Mã phiếu trả',
                    'Thuộc phiếu nhập',
                    'Đại lý',
                    'Lý do trả hàng',
                    'Giá trị giảm trừ nợ',
                  ].map((item) => (
                    <th key={item} className="whitespace-nowrap px-4 py-3">
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {supplierReturns.map((record) => (
                  <tr
                    key={record.id}
                    className="transition hover:bg-blue-50/30"
                  >
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="rounded-md bg-rose-50 px-2 py-1 text-xs font-bold text-rose-600">
                        {record.id}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {record.poId}
                    </td>

                    <td className="px-4 py-3 font-medium text-slate-700">
                      {suppliers.find(
                        (item) => item.id === record.supplierId
                      )?.name || 'Nhà cung cấp'}
                    </td>

                    <td className="px-4 py-3 text-slate-500">
                      {record.reason}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-emerald-700">
                      -{formatVND(record.amount)}
                    </td>
                  </tr>
                ))}

                {!supplierReturns.length && (
                  <EmptyRow colSpan={5}>
                    Chưa có phiếu trả hàng đại lý.
                  </EmptyRow>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* QUẢN LÝ NGUYÊN LIỆU */}
      {showIngredientManager && (
        <IngredientManager
          s={s}
          onClose={() => setShowIngredientManager(false)}
        />
      )}
    </>
  );
}