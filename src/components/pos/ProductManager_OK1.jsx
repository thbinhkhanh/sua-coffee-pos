
import React, { useEffect, useMemo, useState } from 'react';

import {
  X,
  Search,
  Trash2,
  FolderX,
  Package,
  Tag,
  Plus,
} from 'lucide-react';

import { formatVND } from '../../utils/formatters';
import ConfirmDeleteDialog from '../../dialogs/ConfirmDeleteDialog';

const EMPTY_PRODUCT = {
  name: '',
  category: '',
  basePrice: 0,
  image: '☕',
};

const normalizeCategory = (value) =>
  String(value || '').trim().replace(/\s+/g, ' ');

const compareCategory = (value) =>
  normalizeCategory(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

export default function ProductManager({ s, onClose }) {
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [iconKeyword, setIconKeyword] = useState('');

  const [saving, setSaving] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);

  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Danh sách nhóm cục bộ để cập nhật giao diện ngay
  const [localCategories, setLocalCategories] = useState(
    s.categories || []
  );

  // Đồng bộ khi danh sách từ component cha thay đổi
  useEffect(() => {
    setLocalCategories(s.categories || []);
  }, [s.categories]);

  // Chuẩn hóa dữ liệu: hỗ trợ cả chuỗi cũ và object DANHMUC
  const categories = useMemo(() => {
    return (localCategories || [])
      .filter((item) => item && item.active !== false)
      .map((item) =>
        typeof item === 'string' ? item : item.name
      )
      .filter(
        (name) => name && name !== 'Tất cả'
      );
  }, [localCategories]);

  // =========================================
  // DANH SÁCH SẢN PHẨM
  // =========================================
  const products = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    return (s.menu || []).filter((item) =>
      (item.name || '').toLowerCase().includes(search)
    );
  }, [s.menu, keyword]);

  // =========================================
  // NHÓM BIỂU TƯỢNG
  // =========================================
  const filteredIconGroups = useMemo(() => {
    const groups = s.ICON_BANK || [];
    const search = iconKeyword.trim().toLowerCase();

    if (!search) return groups;

    return groups
      .map((group) => ({
        ...group,
        icons: (group.icons || []).filter((icon) =>
          `${group.label} ${icon}`
            .toLowerCase()
            .includes(search)
        ),
      }))
      .filter((group) => group.icons.length);
  }, [s.ICON_BANK, iconKeyword]);

  // =========================================
  // RESET FORM
  // =========================================
  const resetForm = () => {
    setForm({
      ...EMPTY_PRODUCT,
      category: categories[0] || 'Khác',
    });

    setEditingId(null);
    setIconKeyword('');
  };

  // =========================================
  // CHỌN SẢN PHẨM ĐỂ CẬP NHẬT
  // =========================================
  const handleEdit = (product) => {
    if (deleting || saving) return;

    setEditingId(product.id);

    setForm({
      name: product.name || '',
      category: product.category || 'Khác',
      basePrice: product.basePrice ?? 0,
      image: product.image || '☕',
    });

    setIconKeyword('');
  };

  // =========================================
  // THÊM NHÓM THỰC ĐƠN
  // =========================================
  const handleAddCategory = async (e) => {
    e.preventDefault();

    if (savingCategory) return;

    const category = normalizeCategory(newCategoryName);

    if (!category) {
      s.showToast('Vui lòng nhập tên nhóm thực đơn!', 'error');
      return;
    }

    // Kiểm tra trùng ngay trên giao diện
    const exists = categories.some(
      (item) =>
        compareCategory(item) === compareCategory(category)
    );

    if (exists) {
      s.showToast('Nhóm thực đơn đã tồn tại!', 'error');
      return;
    }

    setSavingCategory(true);

    try {
      const result = await s.handleAddCategory(category);

      if (!result) return;

      // Cập nhật danh sách nhóm ngay lập tức
      setLocalCategories((prev) => {
        const alreadyExists = prev.some((item) => {
          const name =
            typeof item === 'string' ? item : item?.name;

          return (
            compareCategory(name) ===
            compareCategory(category)
          );
        });

        if (alreadyExists) return prev;

        return [
          ...prev,
          {
            name: category,
            active: true,
          },
        ];
      });

      // Chọn ngay nhóm vừa thêm trong form sản phẩm
      setForm((prev) => ({
        ...prev,
        category,
      }));

      setNewCategoryName('');
      setShowCategoryForm(false);

      s.showToast('Thêm nhóm thực đơn thành công!', 'success');
    } catch (error) {
      console.error('Lỗi thêm nhóm thực đơn:', error);
      s.showToast('Không thể thêm nhóm thực đơn!', 'error');
    } finally {
      setSavingCategory(false);
    }
  };

  // =========================================
  // MỞ DIALOG XÓA SẢN PHẨM
  // =========================================
  const handleDelete = (product) => {
    if (deleting || saving) return;

    setDeleteTarget({
      type: 'product',
      item: product,
    });
  };

  // =========================================
  // MỞ DIALOG XÓA NHÓM
  // =========================================
  const handleDeleteCategory = (category) => {
    if (deletingCategory || deleting || saving) return;

    setDeleteTarget({
      type: 'category',
      item: category,
    });
  };

  // =========================================
  // ĐÓNG DIALOG XÓA
  // =========================================
  const closeDeleteDialog = () => {
    if (deleting) return;

    setDeleteTarget(null);
  };

  // =========================================
  // XÁC NHẬN XÓA VĨNH VIỄN
  // =========================================
  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;

    const target = deleteTarget;

    setDeleting(true);

    if (target.type === 'category') {
      setDeletingCategory(target.item);
    }

    try {
      let result;

      if (target.type === 'product') {
        result = await s.handleDeleteProduct(target.item.id);
      } else {
        result = await s.handleDeleteCategory(target.item);
      }

      if (result) {
        if (
          target.type === 'product' &&
          editingId === target.item.id
        ) {
          resetForm();
        }

        if (
          target.type === 'category' &&
          editingId &&
          compareCategory(form.category) ===
            compareCategory(target.item)
        ) {
          resetForm();
        }

        setDeleteTarget(null);
      }
    } catch (error) {
      console.error('Lỗi xóa dữ liệu:', error);
      s.showToast('Không thể xóa dữ liệu!', 'error');
    } finally {
      setDeleting(false);
      setDeletingCategory(null);
    }
  };

  // =========================================
  // THÔNG TIN DIALOG XÓA
  // =========================================
  const isDeletingCategory =
    deleteTarget?.type === 'category';

  const deleteItemName = isDeletingCategory
    ? deleteTarget?.item || ''
    : deleteTarget?.item?.name || '';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3">
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}
        <header className="flex items-center justify-between border-b p-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Quản lý thực đơn
            </h2>

            <p className="text-xs text-slate-500">
              Quản lý nhóm thực đơn, thêm món và cập nhật giá bán
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-500"
            aria-label="Đóng"
          >
            <X size={20} />
          </button>
        </header>

        <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-4 lg:grid-cols-5">

          {/* FORM SẢN PHẨM */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="space-y-3 rounded-xl border p-4 lg:col-span-2"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-slate-800">
                {editingId
                  ? 'Cập nhật sản phẩm'
                  : 'Thêm sản phẩm mới'}
              </h3>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-slate-500 hover:text-red-500"
                >
                  Hủy sửa
                </button>
              )}
            </div>

            {/* TÊN SẢN PHẨM */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Tên sản phẩm
              </label>

              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="Tên thức uống"
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-amber-500"
              />
            </div>

            {/* NHÓM THỰC ĐƠN */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Nhóm thực đơn
              </label>

              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    category: e.target.value,
                  }))
                }
                className="w-full rounded-lg border bg-white px-3 py-2 text-sm"
              >
                <option value="">
                  Chọn nhóm thực đơn
                </option>

                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* GIÁ BÁN */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Giá bán cơ bản (VNĐ)
              </label>

              <input
                required
                type="number"
                min="0"
                step="1000"
                value={form.basePrice}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    basePrice: e.target.value,
                  }))
                }
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            {/* BIỂU TƯỢNG */}
            <div>
              <label className="mb-2 block text-xs font-medium text-slate-600">
                Biểu tượng sản phẩm
              </label>

              <div className="mb-2 flex items-center gap-3">
                <span className="flex h-12 w-14 items-center justify-center rounded-lg border bg-amber-50 text-3xl">
                  {form.image}
                </span>

                <span className="text-xs text-slate-500">
                  Biểu tượng đã chọn
                </span>
              </div>

              <div className="relative mb-2">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={iconKeyword}
                  onChange={(e) =>
                    setIconKeyword(e.target.value)
                  }
                  placeholder="Tìm nhóm biểu tượng..."
                  className="w-full rounded-lg border py-2 pl-9 pr-3 text-xs"
                />
              </div>

              <div className="max-h-56 space-y-3 overflow-y-auto rounded-lg border p-3">
                {filteredIconGroups.map((group) => (
                  <div key={group.id}>
                    <p className="mb-2 text-xs font-bold text-slate-600">
                      {group.label}
                    </p>

                    <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
                      {(group.icons || []).map((icon, index) => (
                        <button
                          key={`${group.id}-${index}`}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              image: icon,
                            }))
                          }
                          className={`flex h-10 items-center justify-center rounded-lg border text-2xl transition ${
                            form.image === icon
                              ? 'border-amber-500 bg-amber-50'
                              : 'border-slate-200 hover:bg-amber-50'
                          }`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {!filteredIconGroups.length && (
                  <p className="py-4 text-center text-xs text-slate-400">
                    Không tìm thấy biểu tượng.
                  </p>
                )}
              </div>
            </div>
          </form>

          {/* DANH SÁCH NHÓM VÀ SẢN PHẨM */}
          <section className="min-w-0 space-y-4 lg:col-span-3">

            {/* QUẢN LÝ NHÓM */}
            <div className="overflow-hidden rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-3 shadow-sm">

              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-800">
                    Nhóm thực đơn
                  </h3>

                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Các nhóm sản phẩm đang quản lý
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full border border-amber-200 bg-white px-3 py-1 text-xs font-bold text-amber-700 shadow-sm">
                    {categories.length} nhóm
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setNewCategoryName('');
                      setShowCategoryForm(true);
                    }}
                    className="flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600 active:scale-95"
                  >
                    <Plus size={15} />
                    Thêm nhóm
                  </button>
                </div>
              </div>

              {categories.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                  {categories.map((category, index) => {
                    const count = (s.menu || []).filter(
                      (item) =>
                        compareCategory(item.category) ===
                        compareCategory(category)
                    ).length;

                    return (
                      <div
                        key={category}
                        className={`group flex min-w-0 items-center gap-2 rounded-xl border p-2.5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                          index % 4 === 0
                            ? 'border-amber-200 bg-white hover:border-amber-400'
                            : index % 4 === 1
                              ? 'border-orange-200 bg-orange-50/80 hover:border-orange-400'
                              : index % 4 === 2
                                ? 'border-yellow-200 bg-yellow-50/80 hover:border-yellow-400'
                                : 'border-rose-200 bg-rose-50/70 hover:border-rose-300'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className="break-words text-xs font-bold leading-5 text-slate-800"
                            title={category}
                          >
                            {category}
                          </p>

                          <div className="mt-1">
                            <span className="inline-block rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-100">
                              {count} sản phẩm
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={
                            deleting ||
                            deletingCategory === category
                          }
                          onClick={() =>
                            handleDeleteCategory(category)
                          }
                          title={`Xóa nhóm ${category}`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-100 hover:text-red-600 disabled:opacity-40"
                        >
                          {deletingCategory === category ? (
                            <span className="text-[10px]">...</span>
                          ) : (
                            <FolderX size={15} />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-amber-200 bg-white/70 py-6 text-center">
                  <p className="text-xs text-slate-400">
                    Chưa có nhóm thực đơn.
                  </p>
                </div>
              )}

              <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-5 text-red-600">
                <FolderX
                  size={13}
                  className="mt-0.5 shrink-0"
                />
                Xóa nhóm sẽ xóa vĩnh viễn nhóm và toàn bộ sản phẩm thuộc nhóm khỏi hệ thống.
              </p>
            </div>

            {/* TÌM KIẾM SẢN PHẨM */}
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm sản phẩm..."
                className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus:border-amber-500"
              />
            </div>

            {/* BẢNG SẢN PHẨM */}
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-3">Sản phẩm</th>

                    <th className="whitespace-nowrap px-3 py-3 text-right">
                      Giá bán
                    </th>

                    <th className="px-3 py-3 text-center">
                      Trạng thái
                    </th>

                    <th className="px-3 py-3 text-right">
                      Thao tác
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {products.map((product) => {
                    const isEditing = editingId === product.id;
                    const isInactive = product.active === false;

                    return (
                      <tr
                        key={product.id}
                        onClick={() => handleEdit(product)}
                        title="Bấm để cập nhật sản phẩm"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (
                            e.key === 'Enter' ||
                            e.key === ' '
                          ) {
                            e.preventDefault();
                            handleEdit(product);
                          }
                        }}
                        className={`cursor-pointer transition ${
                          isEditing
                            ? 'bg-amber-50 ring-1 ring-inset ring-amber-300'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="min-w-36 px-3 py-3">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">
                              {product.image || '☕'}
                            </span>

                            <div>
                              <p
                                className={`font-semibold ${
                                  isInactive
                                    ? 'text-slate-400'
                                    : 'text-slate-800'
                                }`}
                              >
                                {product.name}
                              </p>

                              <p className="text-xs text-slate-500">
                                {product.category}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-right font-bold">
                          {formatVND(product.basePrice)}
                        </td>

                        <td className="px-3 py-3 text-center">
                          <span
                            className={`whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-semibold ${
                              isInactive
                                ? 'bg-slate-100 text-slate-500'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {isInactive ? 'Ngừng bán' : 'Đang bán'}
                          </span>
                        </td>

                        <td
                          className="whitespace-nowrap px-3 py-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={deleting || saving}
                            onClick={() => handleDelete(product)}
                            title="Xóa vĩnh viễn sản phẩm"
                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-40"
                          >
                            <Trash2 size={17} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {!products.length && (
                    <tr>
                      <td
                        colSpan="4"
                        className="p-8 text-center text-slate-400"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <Package
                            size={28}
                            className="text-slate-300"
                          />

                          <span>
                            Không có sản phẩm phù hợp.
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] text-slate-400">
              Bấm vào dòng sản phẩm để chỉnh sửa. Sản phẩm đã ngừng bán vẫn có thể được xóa vĩnh viễn.
            </p>
          </section>
        </div>
      </div>

      {/* DIALOG THÊM NHÓM */}
      {showCategoryForm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleAddCategory}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h3 className="text-sm font-bold text-slate-800">
                Thêm nhóm thực đơn
              </h3>

              <button
                type="button"
                disabled={savingCategory}
                onClick={() => {
                  setShowCategoryForm(false);
                  setNewCategoryName('');
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Tên nhóm mới
              </label>

              <input
                autoFocus
                required
                value={newCategoryName}
                onChange={(e) =>
                  setNewCategoryName(e.target.value)
                }
                placeholder="Ví dụ: Cà phê, Trà sữa..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <button
                type="button"
                disabled={savingCategory}
                onClick={() => {
                  setShowCategoryForm(false);
                  setNewCategoryName('');
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Hủy
              </button>

              <button
                type="submit"
                disabled={savingCategory}
                className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-amber-600 disabled:opacity-50"
              >
                <Plus size={14} />
                {savingCategory ? 'Đang lưu...' : 'Thêm nhóm'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DIALOG XÁC NHẬN XÓA */}
      <ConfirmDeleteDialog
        open={!!deleteTarget}
        title={
          isDeletingCategory
            ? 'Xác nhận xóa vĩnh viễn nhóm thực đơn'
            : 'Xác nhận xóa vĩnh viễn sản phẩm'
        }
        description={
          isDeletingCategory
            ? 'Nhóm thực đơn và toàn bộ sản phẩm thuộc nhóm sẽ bị xóa vĩnh viễn khỏi Firestore. Thao tác này không thể hoàn tác.'
            : 'Sản phẩm sẽ bị xóa vĩnh viễn khỏi Firestore và danh sách thực đơn. Thao tác này không thể hoàn tác.'
        }
        itemName={deleteItemName}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
