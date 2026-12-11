import React, { useState, useEffect } from 'react';
import {
  Pencil,
  Check,
  X,
  Plus,
  Trash2,
  Settings2,
  CupSoda,
  Snowflake,
  ImageOff,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

import { SIZES } from '../../data/initialData';
import { formatVND } from '../../utils/formatters';
import ConfirmDeleteToppingDialog from '../../dialogs/ConfirmDeleteToppingDialog';

// =====================================================
// TỰ ĐỘNG QUÉT ẢNH TỪ /src/assets/images/products/
// ĐỒNG BỘ VỚI POSPage.jsx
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
    const baseName = fileName
      .replace(/\.[^/.]+$/, '')
      .toLowerCase();

    acc[path.toLowerCase()] = src;
    acc[fileName.toLowerCase()] = src;
    acc[baseName] = src;
    acc[`/src/assets/images/products/${fileName}`.toLowerCase()] = src;

    return acc;
  },
  {}
);

// =====================================================
// TÌM ĐƯỜNG DẪN ẢNH SẢN PHẨM
// =====================================================
const resolveProductImage = (value) => {
  if (typeof value !== 'string' || !value.trim()) {
    return '';
  }

  const trimmed = value.trim();

  if (
    /^https?:\/\//i.test(trimmed) ||
    /^data:image\//i.test(trimmed) ||
    /^blob:/i.test(trimmed)
  ) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();

  if (PRODUCT_IMAGE_MAP[lower]) {
    return PRODUCT_IMAGE_MAP[lower];
  }

  const fileName = lower.split('/').pop() || '';
  const baseName = fileName.replace(/\.[^/.]+$/, '');

  if (PRODUCT_IMAGE_MAP[fileName]) {
    return PRODUCT_IMAGE_MAP[fileName];
  }

  if (PRODUCT_IMAGE_MAP[baseName]) {
    return PRODUCT_IMAGE_MAP[baseName];
  }

  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  return '';
};

// =====================================================
// HIỂN THỊ ẢNH SẢN PHẨM
// =====================================================
function ProductImage({ image, name }) {
  const [imageError, setImageError] = useState(false);

  const resolvedSrc = resolveProductImage(image);

  if (!resolvedSrc || imageError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-300">
        {resolvedSrc ? (
          <ImageOff size={20} />
        ) : (
          <span className="text-xl sm:text-2xl">
            {image || '☕'}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={name || 'Sản phẩm'}
      className="h-full w-full object-contain p-1"
      loading="eager"
      onError={() => setImageError(true)}
    />
  );
}

// =====================================================
// TÙY CHỌN ĐƯỜNG (%)
// =====================================================
const SUGAR_PERCENT_OPTIONS = [
  { label: '0%', aliases: ['không đường', 'khong duong', '30%'] },
  {
    label: '50%',
    aliases: ['ít đường', 'it duong', 'vừa đường', 'vua duong', '70%'],
  },
  { label: '100%', aliases: ['nhiều đường', 'nhieu duong'] },
];

// =====================================================
// TÙY CHỌN ĐÁ
// =====================================================
const ICE_OPTIONS = [
  {
    label: 'Ít đá',
    aliases: ['0%', '30%', 'ít đá', 'it da'],
  },
  {
    label: 'Vừa đá',
    aliases: ['50%', '70%', 'vừa đá', 'vua da'],
  },
  {
    label: 'Nhiều đá',
    aliases: ['100%', 'nhiều đá', 'nhieu da'],
  },
];

// =====================================================
// SO SÁNH TÙY CHỌN
// =====================================================
const isSameOption = (currentValue, option) => {
  if (!currentValue) return false;

  const normalized = String(currentValue)
    .trim()
    .toLowerCase();

  return (
    normalized === option.label.toLowerCase() ||
    option.aliases.some(
      (alias) => alias.toLowerCase() === normalized
    )
  );
};

// =====================================================
// ĐỊNH DẠNG GIÁ TOPPING
// =====================================================
const formatShortPrice = (price) => {
  const num = Number(price || 0);

  if (num === 0) return '0đ';

  if (num % 1000 === 0 && num >= 1000) {
    return `+${num / 1000}k`;
  }

  return `+${formatVND(num)}`;
};

// =====================================================
// CUSTOMIZE MODAL
// =====================================================
export default function CustomizeModal({ s }) {
  const [manageMode, setManageMode] = useState(false);
  const [mobileToppingsOpen, setMobileToppingsOpen] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [editingPrice, setEditingPrice] = useState('');

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    if (s.customizingProduct) {
      setMobileToppingsOpen(false);
      setManageMode(false);
      setShowAddForm(false);
      setEditingId(null);
    }
  }, [s.customizingProduct?.id]);

  if (!s.customizingProduct) return null;

  const product = s.customizingProduct;
  const toppings = s.toppings || [];
  const selectedToppings = s.customToppings || [];

  const size = SIZES.find(
    (x) => x.id === s.customSize
  );

  // ===================================================
  // TÍNH TỔNG TIỀN
  // ===================================================
  const total =
    Number(product.basePrice || 0) +
    Number(size?.extraPrice || 0) +
    selectedToppings.reduce((sum, selected) => {
      const current = toppings.find(
        (x) => String(x.id) === String(selected.id)
      );

      return sum + (current ? Number(current.price || 0) : 0);
    }, 0);

  // ===================================================
  // THÊM TOPPING
  // ===================================================
  const handleAddTopping = async () => {
    const name = newName.trim();
    const price = Number(newPrice);

    if (!name) {
      return alert('Vui lòng nhập tên topping!');
    }

    if (
      newPrice.trim() === '' ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return alert('Vui lòng nhập giá topping hợp lệ!');
    }

    try {
      setSaving(true);

      await s.handleAddTopping({ name, price });

      setNewName('');
      setNewPrice('');
      setShowAddForm(false);
    } catch (error) {
      console.error('Lỗi thêm topping:', error);
    } finally {
      setSaving(false);
    }
  };

  // ===================================================
  // CẬP NHẬT TOPPING
  // ===================================================
  const handleSaveTopping = async (t) => {
    const name = editingName.trim();
    const price = Number(editingPrice);

    if (!name) {
      return alert('Vui lòng nhập tên topping!');
    }

    if (
      editingPrice.trim() === '' ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return alert('Vui lòng nhập giá topping hợp lệ!');
    }

    try {
      setSaving(true);

      await s.handleUpdateTopping(t.id, {
        name,
        price,
      });

      setEditingId(null);
      setEditingName('');
      setEditingPrice('');
    } catch (error) {
      console.error('Lỗi cập nhật topping:', error);
    } finally {
      setSaving(false);
    }
  };

  // ===================================================
  // HỦY CHỈNH SỬA
  // ===================================================
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
    setEditingPrice('');
  };

  // ===================================================
  // XÓA TOPPING
  // ===================================================
  const confirmRemoveTopping = async () => {
    if (!confirmDelete) return;

    try {
      setSaving(true);

      await s.handleDeleteTopping(confirmDelete.id);

      if (
        String(editingId) === String(confirmDelete.id)
      ) {
        handleCancelEdit();
      }

      setConfirmDelete(null);
    } catch (error) {
      console.error('Lỗi xóa topping:', error);
    } finally {
      setSaving(false);
    }
  };

  // ===================================================
  // ĐÓNG MODAL
  // ===================================================
  const closeModal = () => {
    if (saving) return;

    setManageMode(false);
    setMobileToppingsOpen(false);
    setShowAddForm(false);
    handleCancelEdit();

    s.setCustomizingProduct(null);
  };

  // ===================================================
  // GIAO DIỆN
  // ===================================================
  return (
    <>
      <div className="fixed inset-0 z-[100] flex w-full max-w-full items-center justify-center overflow-hidden bg-slate-950/50 p-2 backdrop-blur-[1px] sm:p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Tùy chỉnh ${product.name}`}
          className="flex max-h-[92dvh] w-full max-w-[390px] min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 sm:max-w-[540px]"
          style={{
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          {/* HEADER: ẢNH + TÊN MÓN/GIÁ + NHÓM SIZE NHỎ + NÚT ĐÓNG */}
          <header className="flex w-full min-w-0 shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-3.5 py-2.5 sm:px-4 sm:py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 sm:h-13 sm:w-13">
                <ProductImage
                  image={product.image}
                  name={product.name}
                />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-extrabold leading-tight text-slate-900 sm:text-base">
                  {product.name}
                </h2>

                <p className="mt-0.5 truncate text-xs font-bold tabular-nums text-[#1766b1]">
                  {formatVND(product.basePrice)}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {/* NHÓM SIZE NHỎ CÙNG HÀNG TÊN MÓN */}
              <div
                aria-label="Kích thước"
                className="flex items-center gap-1 rounded-xl border border-slate-200/90 bg-slate-50/80 p-1"
              >
                {SIZES.map((x, idx) => {
                  const active = s.customSize === x.id;
                  const cupSize = idx === 0 ? 11 : idx === 1 ? 13 : 15;

                  return (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => s.setCustomSize(x.id)}
                      title={`Size ${x.id}`}
                      className={`flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg border transition active:scale-[0.97] sm:h-10 sm:w-10 ${
                        active
                          ? 'border-[#1766b1] bg-blue-50 text-[#1766b1] ring-1 ring-[#1766b1]'
                          : 'border-slate-200/80 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <CupSoda
                        size={cupSize}
                        strokeWidth={2}
                        className={
                          active ? 'text-[#1766b1]' : 'text-slate-400'
                        }
                      />
                      <span className="mt-0.5 text-[10px] font-extrabold leading-none">
                        {x.id}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Đóng"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 active:scale-95"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>
          </header>

          {/* NỘI DUNG DỌC: ĐƯỜNG -> ĐÁ -> TOPPING -> GHI CHÚ */}
          <div className="min-h-0 w-full flex-1 space-y-2 overflow-y-auto overflow-x-hidden px-3.5 py-2 sm:px-4">
            {/* 1. ĐƯỜNG (%) */}
            <section className="min-w-0 rounded-xl border border-slate-200/90 bg-white p-2 sm:p-2.5">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Đường
                </span>
                {s.customSugar && (
                  <span className="text-[11px] font-bold text-[#1766b1]">
                    {s.customSugar}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {SUGAR_PERCENT_OPTIONS.map((opt) => {
                  const active = isSameOption(s.customSugar, opt);

                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => s.setCustomSugar(opt.label)}
                      className={`flex min-h-[38px] min-w-0 items-center justify-center rounded-lg border px-2 py-1 text-center text-xs font-bold leading-tight transition active:scale-[0.98] ${
                        active
                          ? 'border-[#1766b1] bg-blue-50/70 text-[#1766b1] ring-1 ring-[#1766b1]'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2. ĐÁ (DƯỚI NHÓM ĐƯỜNG) */}
            <section className="min-w-0 rounded-xl border border-slate-200/90 bg-white p-2 sm:p-2.5">
              <div className="mb-1">
                <span className="text-xs font-bold text-slate-800">
                  Đá
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {ICE_OPTIONS.map((opt) => {
                  const active = isSameOption(s.customIce, opt);

                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => s.setCustomIce(opt.label)}
                      className={`flex min-h-[42px] min-w-0 flex-col items-center justify-center rounded-lg border px-1.5 py-1 text-center transition active:scale-[0.98] ${
                        active
                          ? 'border-[#1766b1] bg-blue-50/70 font-bold text-[#1766b1] ring-1 ring-[#1766b1]'
                          : 'border-slate-200 bg-white font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <Snowflake
                        size={14}
                        strokeWidth={2}
                        className={`mb-0.5 shrink-0 ${
                          active ? 'text-[#1766b1]' : 'text-slate-400'
                        }`}
                      />

                      <span className="w-full truncate text-[11px] leading-tight">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 3. TOPPING (DƯỚI NHÓM ĐÁ) */}
            <section className="min-w-0 rounded-xl border border-slate-200/90 bg-white p-2 sm:p-2.5">
              <div className="flex min-w-0 items-center justify-between gap-2 sm:mb-1">
                <button
                  type="button"
                  onClick={() => setMobileToppingsOpen((prev) => !prev)}
                  className="flex min-w-0 flex-1 items-center gap-1.5 text-left sm:cursor-default"
                >
                  <span className="text-xs font-bold text-slate-800">
                    Topping
                  </span>

                  {selectedToppings.length > 0 && (
                    <span className="rounded-full bg-[#1766b1] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                      {selectedToppings.length}
                    </span>
                  )}

                  <span className="ml-1 inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-400 sm:hidden">
                    {mobileToppingsOpen ? (
                      <>
                        Thu gọn <ChevronUp size={13} />
                      </>
                    ) : (
                      <>
                        Mở rộng <ChevronDown size={13} />
                      </>
                    )}
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-1">
                  {manageMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileToppingsOpen(true);
                        handleCancelEdit();
                        setShowAddForm((prev) => !prev);
                      }}
                      className="flex shrink-0 items-center gap-0.5 rounded-lg bg-blue-50 px-2 py-1 text-[11px] font-bold text-[#1766b1] hover:bg-blue-100"
                    >
                      <Plus size={12} />
                      Thêm
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setManageMode((prev) => {
                        const next = !prev;
                        if (next) setMobileToppingsOpen(true);
                        return next;
                      });
                      setShowAddForm(false);
                      handleCancelEdit();
                    }}
                    className={`flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                      manageMode
                        ? 'bg-slate-800 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Settings2 size={12} />
                    {manageMode ? 'Xong' : 'Sửa'}
                  </button>
                </div>
              </div>

              <div
                className={`${
                  mobileToppingsOpen ? 'mt-1.5 block' : 'hidden'
                } sm:block`}
              >
                {showAddForm && (
                  <div className="mb-1.5 flex w-full min-w-0 flex-wrap items-center gap-1.5 rounded-lg bg-blue-50/70 p-1.5 ring-1 ring-blue-200/80 sm:flex-nowrap">
                    <input
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Tên topping..."
                      className="h-8 w-full min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2 text-xs outline-none focus:border-[#1766b1] sm:w-auto"
                      autoFocus
                    />

                    <div className="flex w-full items-center gap-1.5 sm:w-auto">
                      <input
                        type="number"
                        min="0"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        placeholder="Giá"
                        className="h-8 min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2 text-right text-xs outline-none focus:border-[#1766b1] sm:w-20 sm:flex-none"
                      />

                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleAddTopping}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1766b1] text-white"
                      >
                        <Check size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowAddForm(false);
                          setNewName('');
                          setNewPrice('');
                        }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white text-slate-500 ring-1 ring-slate-200"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                )}

                {toppings.length === 0 && !showAddForm ? (
                  <p className="py-2 text-center text-xs text-slate-400">
                    Chưa có topping nào
                  </p>
                ) : (
                  <div className="flex flex-col divide-y divide-slate-100">
                    {toppings.map((t) => {
                      const checked = selectedToppings.some(
                        (x) => String(x.id) === String(t.id)
                      );

                      const editing =
                        String(editingId) === String(t.id);

                      if (editing) {
                        return (
                          <div
                            key={t.id}
                            className="flex w-full min-w-0 flex-wrap items-center gap-1.5 py-1.5 sm:flex-nowrap"
                          >
                            <input
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              className="h-8 w-full min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2 text-xs outline-none focus:border-[#1766b1] sm:w-auto"
                              autoFocus
                            />

                            <div className="flex w-full items-center gap-1.5 sm:w-auto">
                              <input
                                type="number"
                                min="0"
                                value={editingPrice}
                                onChange={(e) => setEditingPrice(e.target.value)}
                                className="h-8 min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2 text-right text-xs outline-none focus:border-[#1766b1] sm:w-20 sm:flex-none"
                              />

                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => handleSaveTopping(t)}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-emerald-600 text-white"
                              >
                                <Check size={14} />
                              </button>

                              <button
                                type="button"
                                disabled={saving}
                                onClick={handleCancelEdit}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white text-slate-500 ring-1 ring-slate-200"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={t.id}
                          onClick={() => {
                            if (!manageMode) s.toggleTopping(t);
                          }}
                          className={`flex min-h-[34px] w-full min-w-0 items-center justify-between gap-2 py-1 transition ${
                            !manageMode
                              ? 'cursor-pointer active:bg-slate-50'
                              : ''
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                checked
                                  ? 'border-[#1766b1] bg-[#1766b1] text-white'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {checked && (
                                <Check size={10} strokeWidth={3} />
                              )}
                            </span>

                            <span
                              className={`truncate text-xs ${
                                checked
                                  ? 'font-bold text-[#1766b1]'
                                  : 'font-semibold text-slate-700'
                              }`}
                            >
                              {t.name}
                            </span>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="text-[11px] font-semibold tabular-nums text-slate-500">
                              {formatShortPrice(t.price)}
                            </span>

                            {manageMode && (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingId(t.id);
                                    setEditingName(t.name || '');
                                    setEditingPrice(String(t.price ?? 0));
                                    setShowAddForm(false);
                                  }}
                                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-blue-100 text-[#1766b1]"
                                  title="Sửa"
                                >
                                  <Pencil size={11} />
                                </button>

                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmDelete(t);
                                  }}
                                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-red-100 text-red-600"
                                  title="Xóa"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* 4. GHI CHÚ */}
            <div className="w-full min-w-0">
              <label
                htmlFor="customize-note"
                className="mb-1 block text-xs font-bold text-slate-800"
              >
                Ghi chú{' '}
                <span className="font-normal text-slate-400">
                  (không bắt buộc)
                </span>
              </label>

              <input
                id="customize-note"
                value={s.customNote}
                onChange={(e) => s.setCustomNote(e.target.value)}
                placeholder="Ví dụ: ít ngọt, không đá..."
                className="h-9 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* FOOTER */}
          <footer className="flex w-full min-w-0 shrink-0 items-center justify-end gap-2 border-t border-slate-100 bg-white px-3.5 py-2.5 sm:px-4">
            <button
              type="button"
              onClick={closeModal}
              disabled={saving}
              className="flex h-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98] sm:h-10 sm:px-6"
            >
              Hủy
            </button>

            <button
              type="button"
              onClick={s.handleAddToCart}
              disabled={saving}
              className="flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1766b1] px-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#125494] active:scale-[0.99] disabled:opacity-50 sm:h-10 sm:max-w-[240px] sm:flex-none sm:px-5"
            >
              <Check size={15} strokeWidth={2.5} className="shrink-0" />

              <span className="truncate">Xác nhận</span>

              <span className="shrink-0 tabular-nums">
                ({formatVND(total)})
              </span>
            </button>
          </footer>
        </div>
      </div>

      {/* XÁC NHẬN XÓA TOPPING */}
      <ConfirmDeleteToppingDialog
        open={Boolean(confirmDelete)}
        topping={confirmDelete}
        loading={saving}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={confirmRemoveTopping}
      />
    </>
  );
}