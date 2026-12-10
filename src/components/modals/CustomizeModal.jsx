
import React, { useState } from 'react';

import {
  Pencil,
  Check,
  X,
  Coffee,
  Plus,
  Droplet,
  IceCream,
  StickyNote,
  Trash2,
} from 'lucide-react';

import Modal from './Modal';
import { SIZES } from '../../data/initialData';
import { formatVND } from '../../utils/formatters';
import ConfirmDeleteToppingDialog from '../../dialogs/ConfirmDeleteToppingDialog';

export default function CustomizeModal({ s }) {
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [editingPrice, setEditingPrice] = useState('');

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // Dialog xác nhận xóa topping
  const [confirmDelete, setConfirmDelete] = useState(null);

  if (!s.customizingProduct) return null;

  // Danh sách topping từ Firestore
  const toppings = s.toppings || [];

  const size = SIZES.find(
    (x) => x.id === s.customSize
  );

  // Tính tổng tiền
  const total =
    Number(s.customizingProduct.basePrice || 0) +
    Number(size?.extraPrice || 0) +
    s.customToppings.reduce((sum, selected) => {
      const current = toppings.find(
        (x) => String(x.id) === String(selected.id)
      );

      return sum + (current ? Number(current.price || 0) : 0);
    }, 0);

  // ==========================================
  // THÊM TOPPING
  // ==========================================

  const handleAddTopping = async () => {
    const name = newName.trim();
    const price = Number(newPrice);

    if (!name) {
      alert('Vui lòng nhập tên topping!');
      return;
    }

    if (
      newPrice.trim() === '' ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      alert('Vui lòng nhập giá topping hợp lệ!');
      return;
    }

    try {
      setSaving(true);

      await s.handleAddTopping({
        name,
        price,
      });

      setNewName('');
      setNewPrice('');
      setShowAddForm(false);
    } catch (error) {
      console.error('Lỗi thêm topping:', error);
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // LƯU TÊN VÀ GIÁ TOPPING
  // ==========================================

  const handleSaveTopping = async (t) => {
    const name = editingName.trim();
    const price = Number(editingPrice);

    if (!name) {
      alert('Vui lòng nhập tên topping!');
      return;
    }

    if (
      editingPrice.trim() === '' ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      alert('Vui lòng nhập giá topping hợp lệ!');
      return;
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

  // ==========================================
  // HỦY SỬA TOPPING
  // ==========================================

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
    setEditingPrice('');
  };

  // ==========================================
  // MỞ DIALOG XÁC NHẬN XÓA
  // ==========================================

  const handleRemoveTopping = (t) => {
    setConfirmDelete(t);
  };

  // ==========================================
  // XÁC NHẬN XÓA TOPPING
  // ==========================================

  const confirmRemoveTopping = async () => {
    if (!confirmDelete) return;

    try {
      setSaving(true);

      await s.handleDeleteTopping(confirmDelete.id);

      if (String(editingId) === String(confirmDelete.id)) {
        handleCancelEdit();
      }

      setConfirmDelete(null);
    } catch (error) {
      console.error('Lỗi xóa topping:', error);
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // ĐÓNG MODAL
  // ==========================================

  const closeModal = () => {
    s.setCustomizingProduct(null);
  };

  return (
    <>
      <Modal
        title={`Tùy chỉnh ${s.customizingProduct.name}`}
        onClose={closeModal}
        footer={
          <div className="flex w-full items-center justify-between gap-3">
            <button
              onClick={closeModal}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Hủy
            </button>

            <button
              onClick={s.handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1766b1] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123b70] active:scale-[0.98]"
            >
              <Plus size={17} />
              Thêm vào giỏ

              <span className="rounded-lg bg-white/15 px-2 py-1">
                {formatVND(total)}
              </span>
            </button>
          </div>
        }
      >
        <div className="space-y-3 bg-white">

          {/* THÔNG TIN SẢN PHẨM */}

          <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-2.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-2xl shadow-sm">
              {s.customizingProduct.image || '☕'}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-slate-800">
                {s.customizingProduct.name}
              </p>

              <p className="mt-0.5 text-sm text-slate-500">
                Giá gốc

                <span className="ml-2 font-bold text-[#1766b1]">
                  {formatVND(s.customizingProduct.basePrice)}
                </span>
              </p>
            </div>
          </div>

          {/* KÍCH CỠ */}

          <section>
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coffee size={17} className="text-[#1766b1]" />

                <h3 className="text-sm font-bold text-slate-800">
                  Chọn kích cỡ
                </h3>
              </div>

              <span className="text-xs text-slate-400">
                Chọn 1 kích cỡ
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {SIZES.map((x) => {
                const active = s.customSize === x.id;

                return (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => s.setCustomSize(x.id)}
                    className={`relative rounded-xl border px-3 py-2 transition ${
                      active
                        ? 'border-[#1766b1] bg-blue-50/70 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50'
                    }`}
                  >
                    {active && (
                      <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#1766b1] text-white">
                        <Check size={10} strokeWidth={3} />
                      </span>
                    )}

                    <p
                      className={`text-base font-bold ${
                        active
                          ? 'text-[#1766b1]'
                          : 'text-slate-700'
                      }`}
                    >
                      {x.label}
                    </p>

                    <p
                      className={`mt-0.5 text-xs ${
                        active
                          ? 'font-semibold text-[#1766b1]'
                          : 'text-slate-400'
                      }`}
                    >
                      {x.extraPrice
                        ? `+${formatVND(x.extraPrice)}`
                        : 'Giá gốc'}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ĐƯỜNG VÀ ĐÁ */}

          <section>
            <div className="mb-2 flex items-center gap-2">
              <Droplet size={17} className="text-[#1766b1]" />

              <h3 className="text-sm font-bold text-slate-800">
                Tùy chỉnh khẩu vị
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="rounded-xl border border-slate-200 bg-white p-2.5 transition focus-within:border-blue-300">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Droplet size={15} className="text-sky-500" />
                  Đường
                </span>

                <select
                  value={s.customSugar}
                  onChange={(e) => s.setCustomSugar(e.target.value)}
                  className="mt-1.5 w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700 outline-none focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100"
                >
                  {['0%', '30%', '50%', '70%', '100%'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>

              <label className="rounded-xl border border-slate-200 bg-white p-2.5 transition focus-within:border-blue-300">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <IceCream size={15} className="text-sky-500" />
                  Đá
                </span>

                <select
                  value={s.customIce}
                  onChange={(e) => s.setCustomIce(e.target.value)}
                  className="mt-1.5 w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700 outline-none focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100"
                >
                  {['0%', '30%', '50%', '70%', '100%'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* TOPPING */}

          <section>
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Plus size={17} className="text-[#1766b1]" />

                <h3 className="text-sm font-bold text-slate-800">
                  Topping thêm
                </h3>

                <span className="text-xs text-slate-400">
                  ({toppings.length})
                </span>
              </div>

              <span className="text-xs text-slate-400">
                {s.customToppings.length} đã chọn
              </span>
            </div>

            {/* DANH SÁCH TOPPING */}

            <div className="space-y-1.5">
              {toppings.length === 0 && !showAddForm ? (
                <div className="rounded-lg border border-dashed border-slate-200 py-5 text-center text-sm text-slate-400">
                  Chưa có topping nào.
                </div>
              ) : (
                toppings.map((t) => {
                  const checked = s.customToppings.some(
                    (x) => String(x.id) === String(t.id)
                  );

                  const editing =
                    String(editingId) === String(t.id);

                  return (
                    <div
                      key={t.id}
                      className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 transition ${
                        editing
                          ? 'border-blue-300 bg-blue-50/60'
                          : checked
                            ? 'border-blue-200 bg-blue-50/50'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      {editing ? (
                        <>
                          {/* SỬA TRỰC TIẾP TRÊN CÙNG HÀNG */}

                          <input
                            value={editingName}
                            onChange={(e) =>
                              setEditingName(e.target.value)
                            }
                            placeholder="Tên topping"
                            className="min-w-0 flex-1 rounded-lg border border-blue-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100"
                            autoFocus
                          />

                          <input
                            type="number"
                            min="0"
                            value={editingPrice}
                            onChange={(e) =>
                              setEditingPrice(e.target.value)
                            }
                            placeholder="Giá"
                            className="w-24 shrink-0 rounded-lg border border-blue-200 bg-white px-2 py-1.5 text-right text-sm outline-none focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100"
                          />

                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSaveTopping(t)}
                            className="shrink-0 rounded-lg p-1.5 text-emerald-600 transition hover:bg-emerald-50 disabled:opacity-50"
                            title="Lưu"
                          >
                            <Check size={17} />
                          </button>

                          <button
                            type="button"
                            disabled={saving}
                            onClick={handleCancelEdit}
                            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
                            title="Hủy"
                          >
                            <X size={17} />
                          </button>
                        </>
                      ) : (
                        <>
                          {/* CHỌN TOPPING */}

                          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => s.toggleTopping(t)}
                              className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#1766b1]"
                            />

                            <span
                              className={`min-w-0 truncate text-sm font-medium ${
                                checked
                                  ? 'text-[#1766b1]'
                                  : 'text-slate-700'
                              }`}
                            >
                              {t.name}
                            </span>
                          </label>

                          {/* GIÁ VÀ NÚT SỬA/XÓA */}

                          <div className="flex shrink-0 items-center gap-1">
                            <span className="text-sm font-semibold tabular-nums text-slate-700">
                              +{formatVND(t.price)}
                            </span>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(t.id);
                                setEditingName(t.name || '');
                                setEditingPrice(
                                  String(t.price ?? 0)
                                );
                                setShowAddForm(false);
                              }}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-[#1766b1]"
                              title="Sửa topping"
                            >
                              <Pencil size={14} />
                            </button>

                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleRemoveTopping(t)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                              title="Xóa topping"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })
              )}

              {/* THÊM TOPPING Ở CUỐI DANH SÁCH */}

              {showAddForm ? (
                <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-2">
                  <div className="flex items-center gap-2">
                    <input
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Tên topping mới"
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm outline-none focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100"
                      autoFocus
                    />

                    <input
                      type="number"
                      min="0"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      placeholder="Giá"
                      className="w-24 shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-2 text-right text-sm outline-none focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100"
                    />

                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleAddTopping}
                      className="shrink-0 rounded-lg p-1.5 text-emerald-600 transition hover:bg-emerald-50 disabled:opacity-50"
                      title="Lưu topping"
                    >
                      <Check size={18} />
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        setShowAddForm(false);
                        setNewName('');
                        setNewPrice('');
                      }}
                      className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
                      title="Hủy"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    handleCancelEdit();
                    setShowAddForm(true);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-blue-300 bg-blue-50/40 px-3 py-2 text-sm font-semibold text-[#1766b1] transition hover:bg-blue-50"
                >
                  <Plus size={16} />
                  Thêm topping mới
                </button>
              )}
            </div>
          </section>

          {/* GHI CHÚ */}

          <section>
            <div className="mb-1.5 flex items-center gap-2">
              <StickyNote size={17} className="text-[#1766b1]" />

              <h3 className="text-sm font-bold text-slate-800">
                Ghi chú cho món
              </h3>
            </div>

            <input
              value={s.customNote}
              onChange={(e) => s.setCustomNote(e.target.value)}
              placeholder="Ví dụ: ít ngọt, không lắc..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </section>
        </div>
      </Modal>

      {/* DIALOG XÁC NHẬN XÓA TOPPING */}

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
