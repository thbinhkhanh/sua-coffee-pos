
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
  ArrowRight,
  Trash2,
} from 'lucide-react';

import { formatVND } from '../../utils/formatters';

import QuickAddPage from './QuickAddPage';
import ProductManager from './ProductManager';

// =====================================================
// TỰ ĐỘNG QUÉT ẢNH TỪ /src/assets/images/products/
// =====================================================
const imageModules = import.meta.glob(
  '/src/assets/images/products/*.{png,jpg,jpeg,webp,svg}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
);

const PRODUCT_IMAGE_MAP = Object.entries(imageModules).reduce(
  (acc, [path, src]) => {
    const fileName = path.split('/').pop() || '';
    const baseName = fileName.replace(/\.[^/.]+$/, '').toLowerCase();

    acc[path] = src;
    acc[fileName.toLowerCase()] = src;
    acc[baseName] = src;
    acc[`/src/assets/images/products/${fileName}`.toLowerCase()] = src;

    return acc;
  },
  {}
);

const resolveProductImage = (value) => {
  if (typeof value !== 'string' || !value.trim()) return '';

  const trimmed = value.trim();

  if (
    /^https?:\/\//i.test(trimmed) ||
    /^data:image\//i.test(trimmed) ||
    /^blob:/i.test(trimmed)
  ) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();

  if (PRODUCT_IMAGE_MAP[lower]) return PRODUCT_IMAGE_MAP[lower];

  const fileName = lower.split('/').pop() || '';
  const baseName = fileName.replace(/\.[^/.]+$/, '');

  if (PRODUCT_IMAGE_MAP[fileName]) return PRODUCT_IMAGE_MAP[fileName];
  if (PRODUCT_IMAGE_MAP[baseName]) return PRODUCT_IMAGE_MAP[baseName];

  if (trimmed.startsWith('/')) return trimmed;

  return '';
};

// =====================================================
// HIỂN THỊ ẢNH HOẶC BIỂU TƯỢNG SẢN PHẨM
// =====================================================
const renderProductImage = (image, name, type = 'product') => {
  const isCart = type === 'cart';

  const wrapperClass = isCart
    ? 'flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100'
    : 'mb-2 flex h-28 w-full items-center justify-center overflow-hidden rounded-xl bg-[#f3f7fc] sm:h-32';

  const resolvedSrc = resolveProductImage(image);

  return (
    <div className={wrapperClass}>
      {resolvedSrc ? (
        <img
          src={resolvedSrc}
          alt={name || 'Sản phẩm'}
          className="h-full w-full object-contain p-1"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      ) : (
        <span className={isCart ? 'text-lg' : 'text-4xl'}>
          {image || '☕'}
        </span>
      )}
    </div>
  );
};

export default function POSPage({ s }) {
  const [showProductManager, setShowProductManager] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showMobileCart, setShowMobileCart] = useState(false);

  const [initialCategory, setInitialCategory] = useState('');
  const [managerMode, setManagerMode] = useState('manage');

  // =====================================================
  // HÌNH THỨC PHỤC VỤ VÀ SỐ BÀN
  // =====================================================
  const [orderType, setOrderType] = useState('dine_in');

  const [tables, setTables] = useState(
    Array.from({ length: 10 }, (_, i) =>
      String(i + 1).padStart(2, '0')
    )
  );

  const [selectedTable, setSelectedTable] = useState('01');
  const [showAddTable, setShowAddTable] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');

  const cart = s.cart || [];
  const filteredMenu = s.filteredMenu || [];

  const totalQty = cart.reduce(
    (total, item) => total + Number(item.qty || 0),
    0
  );

  const openProductManager = (mode = 'manage') => {
    setManagerMode(mode);
    setShowProductManager(true);
  };

  const openQuickAdd = (category = '') => {
    setInitialCategory(category);
    setShowQuickAdd(true);
  };

  const closeProductManager = () => setShowProductManager(false);
  const closeQuickAdd = () => setShowQuickAdd(false);

  const closeSearch = () => {
    setShowSearch(false);
    s.setSearchTerm('');
  };

  // =====================================================
  // THÊM BÀN MỚI
  // =====================================================
  const handleAddTable = () => {
    const number = Number(newTableNumber);

    if (!Number.isInteger(number) || number <= 0) {
      alert('Vui lòng nhập số bàn hợp lệ.');
      return;
    }

    const table = String(number).padStart(2, '0');

    if (tables.includes(table)) {
      alert('Số bàn này đã tồn tại.');
      return;
    }

    setTables((prev) =>
      [...prev, table].sort((a, b) => Number(a) - Number(b))
    );

    setSelectedTable(table);
    setNewTableNumber('');
    setShowAddTable(false);
  };

  // =====================================================
  // THANH TOÁN - CHUYỂN THÔNG TIN BÀN SANG CHECKOUT
  // =====================================================
  const handleCheckout = () => {
    if (!cart.length) return;

    if (orderType === 'dine_in' && !selectedTable) {
      alert('Vui lòng chọn số bàn.');
      return;
    }

    const orderInfo = {
      orderType,
      tableNumber: orderType === 'dine_in' ? selectedTable : '',
    };

    setShowMobileCart(false);

    s.handleOpenCheckout(orderInfo);
  };

  // =====================================================
  // XÓA MÓN KHỎI GIỎ HÀNG
  // =====================================================
  const handleRemoveItem = (item) => {
    if (!item) return;

    const qty = Number(item.qty || 1);

    if (typeof s.updateCartQty === 'function') {
      s.updateCartQty(item.cartId, -qty);
    } else if (typeof s.setCart === 'function') {
      s.setCart((prev) =>
        (prev || []).filter(
          (cartItem) => cartItem.cartId !== item.cartId
        )
      );
    }
  };

  const categories = (s.categories || [])
    .filter((cat) => cat && cat.active !== false)
    .map((cat) => (typeof cat === 'string' ? cat : cat.name))
    .filter(Boolean);

  // =====================================================
  // GIAO DIỆN CHỌN HÌNH THỨC PHỤC VỤ
  // DÙNG CHUNG CHO DESKTOP VÀ MOBILE
  // =====================================================
  const serviceTypeSection = (
    <div className="shrink-0 border-b border-slate-200 bg-white p-2.5">
      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
        Hình thức phục vụ
      </p>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setOrderType('dine_in')}
          className={`flex h-9 items-center justify-center gap-2 rounded-lg border text-xs font-bold transition ${
            orderType === 'dine_in'
              ? 'border-[#1766b1] bg-blue-50 text-[#1766b1]'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Coffee size={15} />
          Tại bàn
        </button>

        <button
          type="button"
          onClick={() => {
            setOrderType('takeaway');
            setShowAddTable(false);
          }}
          className={`flex h-9 items-center justify-center gap-2 rounded-lg border text-xs font-bold transition ${
            orderType === 'takeaway'
              ? 'border-[#1766b1] bg-blue-50 text-[#1766b1]'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ShoppingCart size={15} />
          Mang đi
        </button>
      </div>

      {orderType === 'dine_in' && (
        <div className="mt-2.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">
              Chọn số bàn
            </span>

            {selectedTable && (
              <span className="text-[11px] font-semibold text-[#1766b1]">
                Đang chọn: Bàn {selectedTable}
              </span>
            )}
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {tables.map((table) => (
              <button
                key={table}
                type="button"
                onClick={() => setSelectedTable(table)}
                className={`h-8 rounded-lg border text-xs font-bold transition ${
                  selectedTable === table
                    ? 'border-[#1766b1] bg-[#1766b1] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-[#1766b1]'
                }`}
              >
                {table}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowAddTable((prev) => !prev)}
              className="flex h-8 items-center justify-center gap-1 rounded-lg border border-dashed border-blue-300 bg-blue-50 text-xs font-bold text-[#1766b1] transition hover:bg-blue-100"
            >
              <Plus size={14} />
              Thêm
            </button>
          </div>

          {showAddTable && (
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/50 p-2">
              <input
                type="number"
                min="1"
                step="1"
                value={newTableNumber}
                onChange={(e) => setNewTableNumber(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddTable();
                }}
                placeholder="Nhập số bàn mới..."
                className="h-8 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium outline-none focus:border-[#1766b1]"
                autoFocus
              />

              <button
                type="button"
                onClick={handleAddTable}
                className="h-8 rounded-lg bg-[#1766b1] px-3 text-xs font-bold text-white hover:bg-[#12518e]"
              >
                Thêm
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowAddTable(false);
                  setNewTableNumber('');
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100"
                aria-label="Hủy thêm bàn"
              >
                <X size={15} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // =====================================================
  // NỘI DUNG GIỎ HÀNG
  // =====================================================
  const cartBodyAndFooter = (
    <>
      {/* HÌNH THỨC PHỤC VỤ */}
      {serviceTypeSection}

      {/* DANH SÁCH MÓN */}
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto bg-slate-50/70 p-2">
        {!cart.length ? (
          <div className="flex h-full flex-col items-center justify-center py-8 text-center">
            <div className="mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-300 shadow-2xs ring-1 ring-slate-200/70">
              <ShoppingCart size={26} />
            </div>

            <p className="text-sm font-bold text-slate-600">
              Chưa có món nào trong đơn
            </p>

            <p className="mt-0.5 max-w-[210px] text-xs text-slate-400">
              Chạm vào thức uống bên cạnh để thêm nhanh vào đơn.
            </p>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item.cartId}
              className="rounded-xl bg-white p-2 shadow-2xs ring-1 ring-slate-200/70"
            >
              <div className="flex items-center gap-2">
                {renderProductImage(item.image, item.name, 'cart')}

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="truncate text-[13px] font-bold text-slate-800">
                      {item.name}{' '}
                      <span className="text-[#1766b1]">
                        ({item.size})
                      </span>
                    </h4>

                    <b className="shrink-0 text-[13px] font-extrabold tabular-nums text-slate-900">
                      {formatVND(item.unitPrice * item.qty)}
                    </b>
                  </div>

                  <p className="truncate text-[11px] text-slate-500">
                    Đường {item.sugar} • Đá {item.ice}
                    {item.toppings?.length > 0
                      ? ` • +${item.toppings.join(', ')}`
                      : ''}
                  </p>

                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] tabular-nums text-slate-400">
                      {item.note
                        ? `Ghi chú: ${item.note}`
                        : `${formatVND(item.unitPrice)}/ly`}
                    </span>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => s.updateCartQty(item.cartId, -1)}
                        aria-label="Giảm số lượng"
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-[#1766b1] active:scale-95"
                      >
                        <Minus size={12} />
                      </button>

                      <span className="w-5 text-center text-xs font-extrabold tabular-nums text-slate-900">
                        {item.qty}
                      </span>

                      <button
                        type="button"
                        onClick={() => s.updateCartQty(item.cartId, 1)}
                        aria-label="Tăng số lượng"
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-[#1766b1] active:scale-95"
                      >
                        <Plus size={12} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item)}
                        title="Xóa món này"
                        aria-label={`Xóa ${item.name}`}
                        className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-95"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* TỔNG TIỀN VÀ THANH TOÁN */}
      <div className="shrink-0 space-y-1.5 border-t border-slate-200 bg-white px-2.5 py-2">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Tạm tính ({totalQty} ly)</span>

          <span className="font-bold tabular-nums text-slate-700">
            {formatVND(s.cartSubtotal)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <label htmlFor="pos-discount" className="font-medium">
            Giảm giá (VNĐ)
          </label>

          <input
            id="pos-discount"
            type="number"
            min="0"
            step="1000"
            value={s.discount || ''}
            onChange={(e) =>
              s.setDiscount(Math.max(0, Number(e.target.value) || 0))
            }
            placeholder="0"
            className="h-7 w-28 rounded-lg border border-slate-200 bg-slate-50 px-2 text-right text-xs font-bold tabular-nums text-slate-800 outline-none focus:border-[#1766b1] focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Khách cần trả
          </span>

          <strong className="text-base font-extrabold tracking-tight tabular-nums text-[#1766b1]">
            {formatVND(s.cartTotal)}
          </strong>
        </div>

        <button
          type="button"
          disabled={!cart.length}
          onClick={handleCheckout}
          className="flex h-11 w-full items-center justify-between rounded-xl bg-[#1766b1] px-4 text-sm font-bold text-white shadow-md shadow-blue-900/15 transition hover:bg-[#12518e] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
        >
          <span className="flex items-center gap-2">
            <Banknote size={18} />
            Thanh toán
          </span>

          <span className="flex items-center gap-1 rounded-lg bg-black/15 px-2.5 py-1 text-xs font-extrabold tabular-nums">
            {formatVND(s.cartTotal)}
            <ArrowRight size={14} />
          </span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-full bg-[#f8fafc] pb-20 lg:pb-4">
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">

        {/* KHU VỰC THỰC ĐƠN */}
        <section className="flex min-w-0 flex-col gap-3 lg:col-span-8">

          {/* DANH MỤC + TÌM KIẾM + QUẢN LÝ */}
          <div className="rounded-xl bg-white p-2 shadow-2xs ring-1 ring-slate-200/70">
            <div className="flex items-center gap-1.5">
              <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scrollbar-hide">
                {categories.map((cat) => {
                  const active = s.selectedCategory === cat;

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => s.setSelectedCategory(cat)}
                      className={`h-9 shrink-0 rounded-lg px-3.5 text-xs font-bold transition ${
                        active
                          ? 'bg-[#1766b1] text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (showSearch) closeSearch();
                  else setShowSearch(true);
                }}
                title="Tìm thức uống"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
                  showSearch
                    ? 'border-[#1766b1] bg-blue-50 text-[#1766b1]'
                    : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                {showSearch ? <X size={16} /> : <Search size={16} />}
              </button>

              <button
                type="button"
                onClick={() => openProductManager('manage')}
                title="Quản lý món"
                className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-[#1766b1]"
              >
                <Settings size={15} />
                <span className="hidden sm:inline">Quản lý</span>
              </button>
            </div>

            {showSearch && (
              <div className="relative mt-2">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  autoFocus
                  value={s.searchTerm}
                  onChange={(e) => s.setSearchTerm(e.target.value)}
                  placeholder="Tìm tên thức uống..."
                  className="h-9 w-full rounded-lg border border-blue-200 bg-slate-50 pl-9 pr-3 text-xs font-medium text-slate-800 outline-none focus:border-[#1766b1] focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>
            )}
          </div>

          {/* TIÊU ĐỀ DANH SÁCH */}
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal size={14} className="text-slate-400" />

              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Thực đơn • {s.selectedCategory || 'Tất cả'}
              </span>
            </div>

            <span className="text-xs font-semibold tabular-nums text-slate-400">
              {filteredMenu.length} món
            </span>
          </div>

          {/* LƯỚI SẢN PHẨM */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
            {filteredMenu.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => s.openCustomizeModal(item)}
                className="group flex min-w-0 flex-col items-center rounded-xl bg-white p-2.5 text-center shadow-2xs ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:ring-[#1766b1]"
              >
                <div className="w-full">
                  {renderProductImage(item.image, item.name, 'product')}
                </div>

                <div className="flex w-full flex-1 flex-col items-center justify-center pt-0.5">
                  <h3 className="line-clamp-2 w-full text-center text-sm font-bold leading-snug text-slate-800 transition-colors group-hover:text-[#1766b1] sm:text-base">
                    {item.name}
                  </h3>

                  <span className="mt-1.5 w-full text-center text-xs font-extrabold tabular-nums text-[#1766b1] sm:text-sm">
                    {formatVND(item.basePrice)}
                  </span>
                </div>
              </button>
            ))}

            {!filteredMenu.length && (
              <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center">
                <div className="mb-2 flex justify-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <Coffee size={22} />
                  </div>
                </div>

                <p className="text-xs font-bold text-slate-700">
                  {s.selectedCategory === 'Tất cả'
                    ? 'Chưa có thức uống'
                    : `Nhóm "${s.selectedCategory}" chưa có món`}
                </p>

                <p className="mt-0.5 text-[11px] text-slate-400">
                  Bạn có thể thêm món mới vào thực đơn.
                </p>
              </div>
            )}

            {s.selectedCategory !== 'Tất cả' && (
              <button
                type="button"
                onClick={() => openQuickAdd(s.selectedCategory)}
                className="flex min-h-[175px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-white p-3 text-center transition hover:border-[#1766b1] hover:bg-blue-50/50"
              >
                <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1766b1]">
                  <Plus size={22} />
                </span>

                <span className="text-xs font-bold text-[#1766b1]">
                  Thêm món mới
                </span>

                <span className="mt-0.5 max-w-full truncate text-[11px] font-medium text-slate-400">
                  {s.selectedCategory}
                </span>
              </button>
            )}
          </div>
        </section>

        {/* GIỎ HÀNG DESKTOP */}
        <aside className="sticky top-16 hidden h-[calc(100dvh-8.5rem)] min-h-[360px] flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80 lg:col-span-4 lg:flex">
          <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 px-3 py-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                <ShoppingCart size={15} />
              </div>

              <div>
                <h2 className="text-sm font-bold leading-tight text-slate-900">
                  Đơn hàng hiện tại
                </h2>

                <p className="text-[10px] text-slate-400">
                  Chi tiết đơn hàng
                </p>
              </div>
            </div>

            <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-extrabold tabular-nums text-slate-700">
              {totalQty} ly
            </span>
          </div>

          {cartBodyAndFooter}
        </aside>
      </div>

      {/* THANH GIỎ HÀNG MOBILE */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 p-2.5 backdrop-blur-xs lg:hidden">
        <button
          type="button"
          onClick={() => setShowMobileCart(true)}
          className="flex h-12 w-full items-center justify-between gap-3 rounded-xl bg-[#1766b1] px-4 text-white shadow-md shadow-blue-900/15 transition active:scale-[0.99]"
        >
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
              <ShoppingCart size={18} />

              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-extrabold tabular-nums text-[#1766b1]">
                {totalQty}
              </span>
            </div>

            <div className="text-left">
              <p className="text-xs font-bold leading-tight">
                Xem đơn hàng ({totalQty} ly)
              </p>

              <p className="text-[10px] text-blue-100">
                Chạm để điều chỉnh &amp; thanh toán
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-sm font-extrabold tabular-nums">
              {formatVND(s.cartTotal)}
            </span>

            <ArrowRight size={17} />
          </div>
        </button>
      </div>

      {/* DRAWER GIỎ HÀNG MOBILE */}
      {showMobileCart && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center lg:hidden">
          <button
            type="button"
            aria-label="Đóng giỏ hàng"
            onClick={() => setShowMobileCart(false)}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-[1px]"
          />

          <div
            className="relative flex h-[95dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                  <ShoppingCart size={17} />
                </div>

                <div>
                  <h2 className="text-sm font-bold leading-tight text-slate-900">
                    Đơn hàng hiện tại
                  </h2>

                  <p className="text-[11px] text-slate-400">
                    {totalQty} ly thức uống
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowMobileCart(false)}
                aria-label="Đóng"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            {cartBodyAndFooter}
          </div>
        </div>
      )}

      {/* THÊM NHANH SẢN PHẨM */}
      {showQuickAdd && (
        <QuickAddPage
          s={s}
          category={initialCategory}
          onClose={closeQuickAdd}
        />
      )}

      {/* QUẢN LÝ THỰC ĐƠN */}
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
