
import React, { useState } from 'react';

import {
  Search,
  X,
  ShoppingCart,
  Coffee,
  Minus,
  Plus,
  Banknote,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';

import { formatVND } from '../../utils/formatters';

import QuickAddPage from './QuickAddPage';
import ProductManager from './ProductManager';

export default function POSPage({ s }) {
  const [showProductManager, setShowProductManager] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const [initialCategory, setInitialCategory] = useState('');
  const [managerMode, setManagerMode] = useState('manage');

  // =========================================
  // MỞ QUẢN LÝ SẢN PHẨM
  // =========================================
  const openProductManager = (mode = 'manage') => {
    setManagerMode(mode);
    setShowProductManager(true);
  };

  // =========================================
  // MỞ THÊM SẢN PHẨM
  // =========================================
  const openQuickAdd = (category = '') => {
    setInitialCategory(category);
    setShowQuickAdd(true);
  };

  // =========================================
  // ĐÓNG CÁC MÀN HÌNH
  // =========================================
  const closeProductManager = () => {
    setShowProductManager(false);
  };

  const closeQuickAdd = () => {
    setShowQuickAdd(false);
  };

  const closeSearch = () => {
    setShowSearch(false);
    s.setSearchTerm('');
  };

  // =========================================
  // LẤY TÊN NHÓM TỪ DANHMUC
  // =========================================
  const categories = (s.categories || [])
    .filter((cat) => cat && cat.active !== false)
    .map((cat) => typeof cat === 'string' ? cat : cat.name)
    .filter(Boolean);

  return (
    <div className="min-h-full bg-[#f8fafc]">

      {/* THANH CÔNG CỤ */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-800">
            Thực đơn
          </h2>

          <p className="mt-0.5 text-xs text-slate-500">
            Chọn thức uống để thêm vào đơn hàng
          </p>
        </div>

        <button
          type="button"
          onClick={() => openProductManager('manage')}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
        >
          <Settings size={16} />
          Quản lý sản phẩm
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">

        {/* KHU VỰC THỰC ĐƠN */}
        <section className="flex min-w-0 flex-col gap-4 lg:col-span-8">

          {/* DANH MỤC VÀ TÌM KIẾM */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">

              {/* DANH SÁCH NHÓM */}
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">

                {categories.map((cat) => {
                  const active = s.selectedCategory === cat;

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => s.setSelectedCategory(cat)}
                      className={`rounded-lg px-4 py-2.5 text-[13px] font-semibold transition-all ${
                        active
                          ? 'bg-[#1766b1] text-white shadow-sm shadow-blue-900/10'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* TÌM KIẾM */}
              <div className="flex shrink-0 items-center justify-end gap-2">

                {showSearch && (
                  <div className="relative w-[180px] animate-in fade-in slide-in-from-right-2 duration-200 sm:w-[210px]">
                    <Search
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      autoFocus
                      value={s.searchTerm}
                      onChange={(e) => s.setSearchTerm(e.target.value)}
                      placeholder="Tìm thức uống..."
                      className="h-9 w-full rounded-lg border border-blue-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (showSearch) {
                      closeSearch();
                    } else {
                      setShowSearch(true);
                    }
                  }}
                  title={showSearch ? 'Đóng tìm kiếm' : 'Tìm thức uống'}
                  aria-label={showSearch ? 'Đóng tìm kiếm' : 'Tìm thức uống'}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
                    showSearch
                      ? 'border-blue-200 bg-blue-50 text-[#1766b1]'
                      : 'border-slate-200 bg-white text-slate-500 hover:border-blue-300 hover:bg-blue-50 hover:text-[#1766b1]'
                  }`}
                >
                  {showSearch ? (
                    <X size={17} />
                  ) : (
                    <Search size={17} />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* TIÊU ĐỀ DANH SÁCH */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-slate-400" />

              <span className="text-sm font-semibold text-slate-700">
                Danh sách thức uống
              </span>
            </div>

            <span className="text-xs font-medium text-slate-400">
              {s.filteredMenu.length} sản phẩm
            </span>
          </div>

          {/* DANH SÁCH MÓN */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">

            {s.filteredMenu.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => s.openCustomizeModal(item)}
                className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-slate-200/70 sm:p-3.5"
              >
                {/* HÌNH ẢNH */}
                <div className="relative mb-2 flex h-16 w-full items-center justify-center overflow-hidden rounded-xl bg-[#f5f7fa] sm:h-20">
                  <span className="text-[38px] transition-transform duration-200 group-hover:scale-110 sm:text-[44px]">
                    {item.image || '☕'}
                  </span>

                  <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200/70 bg-white text-slate-500 opacity-0 shadow-sm transition-all group-hover:opacity-100">
                    <Plus size={14} />
                  </span>
                </div>

                {/* THÔNG TIN SẢN PHẨM */}
                <div className="flex w-full flex-1 flex-col">
                  <span className="mb-1 w-fit max-w-full truncate rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                    {item.category}
                  </span>

                  <h3 className="mb-2 line-clamp-2 min-h-[36px] text-[13px] font-semibold leading-[18px] text-slate-800 transition-colors group-hover:text-[#1766b1] sm:text-sm">
                    {item.name}
                  </h3>

                  {/* GIÁ BÁN */}
                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <span className="text-sm font-bold tracking-tight text-[#1766b1]">
                      {formatVND(item.basePrice)}
                    </span>

                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1] transition-colors group-hover:bg-[#1766b1] group-hover:text-white">
                      <Plus size={16} />
                    </span>
                  </div>
                </div>
              </button>
            ))}

            {/* KHÔNG CÓ SẢN PHẨM */}
            {!s.filteredMenu.length && (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center">
                <div className="mb-3 flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Coffee size={24} />
                  </div>
                </div>

                <p className="text-sm font-semibold text-slate-700">
                  {s.selectedCategory === 'Tất cả'
                    ? 'Chưa có thức uống'
                    : `Nhóm "${s.selectedCategory}" chưa có món`}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Bạn có thể thêm món mới vào thực đơn.
                </p>
              </div>
            )}

            {/* Ô THÊM MÓN */}
            {s.selectedCategory !== 'Tất cả' && (
              <button
                type="button"
                onClick={() => openQuickAdd(s.selectedCategory)}
                className="group flex min-h-[180px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-white p-3 text-center transition hover:border-blue-500 hover:bg-blue-50/60 sm:min-h-[200px]"
              >
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1766b1] transition group-hover:scale-110 group-hover:bg-[#1766b1] group-hover:text-white">
                  <Plus size={26} strokeWidth={2} />
                </span>

                <span className="text-sm font-bold text-[#1766b1]">
                  Thêm món mới
                </span>

                <span className="mt-1 text-xs text-slate-400">
                  Thêm món vào nhóm
                </span>

                <span className="mt-1 max-w-full truncate text-xs font-semibold text-slate-500">
                  {s.selectedCategory}
                </span>
              </button>
            )}
          </div>
        </section>

        {/* GIỎ HÀNG */}
        <aside className="sticky top-24 flex h-[calc(100vh-285px)] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:col-span-4">

          {/* HEADER GIỎ HÀNG */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1766b1]">
                <ShoppingCart size={19} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  Đơn hàng hiện tại
                </h2>

                <p className="mt-0.5 text-[11px] text-slate-400">
                  Chi tiết đơn hàng
                </p>
              </div>
            </div>

            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
              {s.cart.reduce((a, i) => a + i.qty, 0)} ly
            </span>
          </div>

          {/* DANH SÁCH MÓN */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {!s.cart.length ? (
              <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-300">
                  <ShoppingCart size={30} />
                </div>

                <p className="text-sm font-semibold text-slate-600">
                  Chưa có món nào trong đơn
                </p>

                <p className="mt-1 max-w-[220px] text-xs leading-5 text-slate-400">
                  Bấm vào món bên trái để chọn Size & Topping
                </p>
              </div>
            ) : (
              s.cart.map((item) => (
                <div
                  key={item.cartId}
                  className="rounded-xl border border-slate-200 bg-white p-3 transition hover:border-slate-300"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-[13px] font-semibold text-slate-800">
                        {item.name}{' '}
                        <span className="text-xs font-bold text-[#1766b1]">
                          ({item.size})
                        </span>
                      </h4>

                      <p className="mt-1 text-[11px] text-slate-500">
                        Đường {item.sugar} • Đá {item.ice}
                      </p>

                      {item.toppings.length > 0 && (
                        <p className="mt-1 text-[11px] text-blue-600">
                          + {item.toppings.join(', ')}
                        </p>
                      )}

                      {item.note && (
                        <p className="mt-1 text-[11px] italic text-slate-400">
                          Ghi chú: {item.note}
                        </p>
                      )}
                    </div>

                    <b className="whitespace-nowrap text-sm font-bold text-slate-800">
                      {formatVND(item.unitPrice * item.qty)}
                    </b>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <span className="text-xs text-slate-400">
                      {formatVND(item.unitPrice)} / ly
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => s.updateCartQty(item.cartId, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Minus size={13} />
                      </button>

                      <b className="w-5 text-center text-sm text-slate-800">
                        {item.qty}
                      </b>

                      <button
                        type="button"
                        onClick={() => s.updateCartQty(item.cartId, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* KHU VỰC THANH TOÁN */}
          <div className="space-y-3 border-t border-slate-200 bg-[#f8fafc] p-4">
            <div className="flex justify-between text-sm text-slate-500">
              <span>Tạm tính</span>

              <b className="text-slate-700">
                {formatVND(s.cartSubtotal)}
              </b>
            </div>

            <div className="flex items-center justify-between text-sm text-slate-500">
              <label>Giảm giá (VNĐ)</label>

              <input
                type="number"
                min="0"
                step="1000"
                value={s.discount || ''}
                onChange={(e) =>
                  s.setDiscount(Math.max(0, Number(e.target.value) || 0))
                }
                placeholder="0"
                className="w-28 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-right text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="text-sm font-bold text-slate-800">
                Khách cần trả
              </span>

              <strong className="text-xl font-extrabold tracking-tight text-[#1766b1]">
                {formatVND(s.cartTotal)}
              </strong>
            </div>

            <button
              type="button"
              disabled={!s.cart.length}
              onClick={s.handleOpenCheckout}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1766b1] py-3 text-sm font-bold text-white shadow-sm shadow-blue-900/10 transition hover:bg-[#123b70] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
            >
              <Banknote size={19} />
              Thanh toán & Xuất hóa đơn
            </button>
          </div>
        </aside>
      </div>

      {/* ===================================== */}
      {/* CÁC TRANG THÊM / QUẢN LÝ */}
      {/* ===================================== */}

      {/* THÊM SẢN PHẨM */}
      {showQuickAdd && (
        <QuickAddPage
          s={s}
          category={initialCategory}
          onClose={closeQuickAdd}
        />
      )}

      {/* QUẢN LÝ SẢN PHẨM */}
      {showProductManager && (
        <ProductManager
          s={s}
          initialMode={managerMode}
          onClose={closeProductManager}
        />
      )}
    </div>
  );
}
