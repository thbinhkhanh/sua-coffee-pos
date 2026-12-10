import React, { useState } from 'react';
import {
  Pencil,
  Check,
  X,
  Plus,
  Trash2,
  Settings2,
} from 'lucide-react';

import { SIZES } from '../../data/initialData';
import { formatVND } from '../../utils/formatters';
import ConfirmDeleteToppingDialog from '../../dialogs/ConfirmDeleteToppingDialog';

const isImagePath = (value) =>
  typeof value === 'string' &&
  (value.startsWith('/') ||
    value.startsWith('http://') ||
    value.startsWith('https://'));

const LEVELS = ['0%', '30%', '50%', '70%', '100%'];

export default function CustomizeModal({ s }) {
  const [manageMode, setManageMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [editingPrice, setEditingPrice] = useState('');
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  if (!s.customizingProduct) return null;

  const product = s.customizingProduct;
  const toppings = s.toppings || [];
  const selectedToppings = s.customToppings || [];
  const size = SIZES.find((x) => x.id === s.customSize);

  const total =
    Number(product.basePrice || 0) +
    Number(size?.extraPrice || 0) +
    selectedToppings.reduce((sum, selected) => {
      const current = toppings.find(
        (x) => String(x.id) === String(selected.id)
      );
      return sum + (current ? Number(current.price || 0) : 0);
    }, 0);

  const handleAddTopping = async () => {
    const name = newName.trim();
    const price = Number(newPrice);

    if (!name) return alert('Vui lòng nhập tên topping!');
    if (newPrice.trim() === '' || !Number.isFinite(price) || price < 0) {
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

  const handleSaveTopping = async (t) => {
    const name = editingName.trim();
    const price = Number(editingPrice);

    if (!name) return alert('Vui lòng nhập tên topping!');
    if (editingPrice.trim() === '' || !Number.isFinite(price) || price < 0) {
      return alert('Vui lòng nhập giá topping hợp lệ!');
    }

    try {
      setSaving(true);
      await s.handleUpdateTopping(t.id, { name, price });
      setEditingId(null);
      setEditingName('');
      setEditingPrice('');
    } catch (error) {
      console.error('Lỗi cập nhật topping:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
    setEditingPrice('');
  };

  const confirmRemoveTopping = async () => {
    if (!confirmDelete) return;
    try {
      setSaving(true);
      await s.handleDeleteTopping(confirmDelete.id);
      if (String(editingId) === String(confirmDelete.id)) handleCancelEdit();
      setConfirmDelete(null);
    } catch (error) {
      console.error('Lỗi xóa topping:', error);
    } finally {
      setSaving(false);
    }
  };

  const closeModal = () => {
    if (saving) return;
    setManageMode(false);
    setShowAddForm(false);
    handleCancelEdit();
    s.setCustomizingProduct(null);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/60 backdrop-blur-[1px] sm:items-center sm:p-4"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) closeModal();
        }}
      >
        {/* Modal container: 95% chiều cao trên mobile, gọn gàng trên tablet/desktop */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Tùy chỉnh ${product.name}`}
          className="flex h-[95dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-slate-50 shadow-2xl sm:h-[min(86dvh,640px)] sm:max-w-[460px] sm:rounded-2xl"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          {/* 1. COMPACT POS HEADER */}
          <header className="flex shrink-0 items-center justify-between gap-2.5 border-b border-slate-200/80 bg-white px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              {isImagePath(product.image) ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-10 w-10 shrink-0 rounded-lg border border-slate-100 bg-slate-100 object-cover"
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl">
                  {product.image || '☕'}
                </div>
              )}

              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-bold leading-tight text-slate-900">
                  {product.name}
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-[#1766b1]">
                  {formatVND(product.basePrice)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeModal}
              disabled={saving}
              aria-label="Đóng"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 active:scale-95"
            >
              <X size={18} />
            </button>
          </header>

          {/* 2. SCROLLABLE BODY */}
          <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
            {/* SIZE - 1 hàng ngang gọn */}
            <section className="rounded-xl bg-white p-2.5 shadow-xs ring-1 ring-slate-200/60">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Kích cỡ
                </span>
                <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#1766b1]">
                  Bắt buộc
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {SIZES.map((x) => {
                  const active = s.customSize === x.id;
                  return (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => s.setCustomSize(x.id)}
                      className={`flex flex-col items-center justify-center rounded-lg border py-1.5 transition active:scale-[0.98] ${
                        active
                          ? 'border-[#1766b1] bg-[#1766b1] text-white shadow-xs'
                          : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-sm font-extrabold leading-none">
                        {x.id}
                      </span>
                      <span
                        className={`mt-1 text-[11px] leading-none ${
                          active ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {x.extraPrice ? `+${formatVND(x.extraPrice)}` : 'Chuẩn'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ĐƯỜNG & ĐÁ - Nút bấm 1 chạm chuẩn POS */}
            <section className="space-y-2.5 rounded-xl bg-white p-2.5 shadow-xs ring-1 ring-slate-200/60">
              {/* Mức đường */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Đường
                  </span>
                  <span className="text-xs font-bold text-[#1766b1]">
                    {s.customSugar}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {LEVELS.map((lvl) => {
                    const active = s.customSugar === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => s.setCustomSugar(lvl)}
                        className={`h-8 rounded-lg text-xs font-bold transition active:scale-95 ${
                          active
                            ? 'bg-[#1766b1] text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100" />

              {/* Mức đá */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Đá
                  </span>
                  <span className="text-xs font-bold text-[#1766b1]">
                    {s.customIce}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {LEVELS.map((lvl) => {
                    const active = s.customIce === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => s.setCustomIce(lvl)}
                        className={`h-8 rounded-lg text-xs font-bold transition active:scale-95 ${
                          active
                            ? 'bg-[#1766b1] text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* TOPPING - Chạm cả dòng để chọn, chế độ Quản lý tách gọn */}
            <section className="rounded-xl bg-white p-2.5 shadow-xs ring-1 ring-slate-200/60">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Topping
                  </span>
                  {selectedToppings.length > 0 && (
                    <span className="rounded-full bg-[#1766b1] px-1.5 py-0.2 text-[10px] font-bold text-white">
                      {selectedToppings.length}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {manageMode && (
                    <button
                      type="button"
                      onClick={() => {
                        handleCancelEdit();
                        setShowAddForm((prev) => !prev);
                      }}
                      className="flex items-center gap-0.5 rounded-md bg-blue-50 px-2 py-1 text-[11px] font-bold text-[#1766b1] hover:bg-blue-100"
                    >
                      <Plus size={13} />
                      Thêm
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setManageMode((prev) => !prev);
                      setShowAddForm(false);
                      handleCancelEdit();
                    }}
                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                      manageMode
                        ? 'bg-slate-800 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Settings2 size={12} />
                    {manageMode ? 'Xong' : 'Sửa list'}
                  </button>
                </div>
              </div>

              {/* Form thêm nhanh */}
              {showAddForm && (
                <div className="mb-2 flex items-center gap-1.5 rounded-lg bg-blue-50/80 p-2 ring-1 ring-blue-200">
                  <input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Tên topping..."
                    className="h-8 min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2 text-xs outline-none focus:border-[#1766b1]"
                    autoFocus
                  />
                  <input
                    type="number"
                    min="0"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="Giá"
                    className="h-8 w-20 rounded-md border border-slate-200 bg-white px-2 text-right text-xs outline-none focus:border-[#1766b1]"
                  />
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleAddTopping}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1766b1] text-white"
                  >
                    <Check size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setNewName('');
                      setNewPrice('');
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white text-slate-500"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              {toppings.length === 0 && !showAddForm ? (
                <p className="py-3 text-center text-xs text-slate-400">
                  Chưa có topping nào
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {toppings.map((t) => {
                    const checked = selectedToppings.some(
                      (x) => String(x.id) === String(t.id)
                    );
                    const editing = String(editingId) === String(t.id);

                    if (editing) {
                      return (
                        <div
                          key={t.id}
                          className="flex items-center gap-1.5 py-1.5"
                        >
                          <input
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="h-8 min-w-0 flex-1 rounded-md border border-slate-300 px-2 text-xs outline-none focus:border-[#1766b1]"
                            autoFocus
                          />
                          <input
                            type="number"
                            min="0"
                            value={editingPrice}
                            onChange={(e) => setEditingPrice(e.target.value)}
                            className="h-8 w-20 rounded-md border border-slate-300 px-2 text-right text-xs outline-none focus:border-[#1766b1]"
                          />
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSaveTopping(t)}
                            className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-600 text-white"
                          >
                            <Check size={15} />
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={handleCancelEdit}
                            className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 text-slate-500"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={t.id}
                        onClick={() => {
                          if (!manageMode) s.toggleTopping(t);
                        }}
                        className={`flex min-h-[40px] items-center justify-between gap-2 py-1.5 transition ${
                          !manageMode ? 'cursor-pointer active:bg-slate-50' : ''
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <div
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                              checked
                                ? 'border-[#1766b1] bg-[#1766b1] text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {checked && <Check size={13} strokeWidth={3} />}
                          </div>

                          <span
                            className={`truncate text-sm ${
                              checked
                                ? 'font-semibold text-[#1766b1]'
                                : 'text-slate-700'
                            }`}
                          >
                            {t.name}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="text-xs font-medium tabular-nums text-slate-500">
                            +{formatVND(t.price)}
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
                                className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 text-[#1766b1]"
                                title="Sửa"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                disabled={saving}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setConfirmDelete(t);
                                }}
                                className="flex h-7 w-7 items-center justify-center rounded-md bg-red-50 text-red-600"
                                title="Xóa"
                              >
                                <Trash2 size={13} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* GHI CHÚ - Gọn 1 dòng */}
            <section className="rounded-xl bg-white p-2.5 shadow-xs ring-1 ring-slate-200/60">
              <input
                value={s.customNote}
                onChange={(e) => s.setCustomNote(e.target.value)}
                placeholder="Ghi chú món (VD: Ít ngọt, để riêng đá...)"
                className="h-9 w-full rounded-lg bg-slate-50 px-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none ring-1 ring-slate-200/80 focus:bg-white focus:ring-[#1766b1]"
              />
            </section>
          </div>

          {/* 3. POS ACTION FOOTER */}
          <footer className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5">
            <button
              type="button"
              onClick={closeModal}
              disabled={saving}
              className="flex h-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-bold text-slate-600 transition hover:bg-slate-100 active:scale-[0.98]"
            >
              Hủy
            </button>

            <button
              type="button"
              onClick={s.handleAddToCart}
              disabled={saving}
              className="flex h-11 min-w-0 flex-1 items-center justify-between rounded-xl bg-[#1766b1] px-4 text-sm font-bold text-white shadow-md shadow-blue-900/15 transition hover:bg-[#125494] active:scale-[0.99] disabled:opacity-50"
            >
              <span className="flex items-center gap-1.5">
                <Plus size={18} strokeWidth={2.5} />
                Thêm vào đơn
              </span>
              <span className="rounded-lg bg-black/15 px-2.5 py-1 text-sm font-extrabold tabular-nums">
                {formatVND(total)}
              </span>
            </button>
          </footer>
        </div>
      </div>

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