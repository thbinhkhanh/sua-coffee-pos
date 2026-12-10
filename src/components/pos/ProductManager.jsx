
import React, { useEffect, useMemo, useRef, useState } from 'react';

import {
  X,
  Save,
  Search,
  Trash2,
  Package,
  Plus,
  Folder,
  Tag,
} from 'lucide-react';

import { formatVND } from '../../utils/formatters';
import ConfirmDeleteDialog from '../../dialogs/ConfirmDeleteDialog';

const EMPTY_PRODUCT = {
  name: '',
  category: '',
  basePrice: 0,
  image: '☕',
};

const inputClass =
  'mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-normal text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:ring-1 focus:ring-blue-100';

const labelClass = 'block text-sm font-semibold text-slate-600';

const compareCategory = (value) =>
  String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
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

  // Dữ liệu hiển thị tại giao diện
  const [localCategories, setLocalCategories] = useState(
    s.categories || []
  );

  const [localProducts, setLocalProducts] = useState(
    s.menu || []
  );

  // Ngăn thao tác trùng khi Firestore đang xử lý nền
  const savingRef = useRef(false);
  const savingCategoryRef = useRef(false);
  const deletingRef = useRef(false);

  // Đồng bộ danh sách nhóm từ component cha
  useEffect(() => {
    setLocalCategories(s.categories || []);
  }, [s.categories]);

  // Đồng bộ danh sách sản phẩm từ component cha
  useEffect(() => {
    setLocalProducts(s.menu || []);
  }, [s.menu]);

  // Chuẩn hóa danh sách nhóm
  const categories = useMemo(() => {
    return (localCategories || [])
      .filter((item) => item && item.active !== false)
      .map((item) =>
        typeof item === 'string' ? item : item.name
      )
      .filter((name) => name && name !== 'Tất cả');
  }, [localCategories]);

  // Danh sách sản phẩm
  const products = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    return (localProducts || []).filter((item) =>
      (item.name || '').toLowerCase().includes(search)
    );
  }, [localProducts, keyword]);

  // Nhóm biểu tượng
  const filteredIconGroups = useMemo(() => {
    const groups = s.ICON_BANK || [];
    const search = iconKeyword.trim().toLowerCase();

    if (!search) return groups;

    return groups
      .map((group) => ({
        ...group,
        icons: (group.icons || []).filter((icon) =>
          `${group.label} ${icon}`.toLowerCase().includes(search)
        ),
      }))
      .filter((group) => group.icons.length);
  }, [s.ICON_BANK, iconKeyword]);

  // Reset form
  const resetForm = () => {
    setForm({
      ...EMPTY_PRODUCT,
      category: categories[0] || 'Khác',
    });

    setEditingId(null);
    setIconKeyword('');
  };

  // Chọn sản phẩm để chỉnh sửa
  const handleEdit = (product) => {
    if (deletingRef.current || savingRef.current) return;

    setEditingId(product.id);

    setForm({
      name: product.name || '',
      category: product.category || 'Khác',
      basePrice: product.basePrice ?? 0,
      image: product.image || '☕',
    });

    setIconKeyword('');
  };

  // LƯU SẢN PHẨM - CẬP NHẬT GIAO DIỆN TRƯỚC
  const handleSave = (e) => {
    e.preventDefault();

    if (savingRef.current || deletingRef.current) return;

    if (!form.name.trim()) {
      s.showToast('Vui lòng nhập tên sản phẩm!', 'error');
      return;
    }

    if (
      form.basePrice === '' ||
      !Number.isFinite(Number(form.basePrice)) ||
      Number(form.basePrice) < 0
    ) {
      s.showToast('Giá bán không hợp lệ!', 'error');
      return;
    }

    if (!form.category) {
      s.showToast('Vui lòng chọn nhóm thực đơn!', 'error');
      return;
    }

    const data = {
      ...form,
      name: form.name.trim(),
      category: form.category,
      basePrice: Number(form.basePrice),
      image: form.image || '☕',
    };

    const isEditing = Boolean(editingId);
    const previousProducts = localProducts;
    const previousEditingId = editingId;

    savingRef.current = true;
    setSaving(true);

    // Cập nhật giao diện ngay lập tức
    if (isEditing) {
      setLocalProducts((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, ...data }
            : item
        )
      );
    } else {
      const optimisticProduct = {
        ...data,
        id: `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        active: true,
      };

      setLocalProducts((prev) => [
        optimisticProduct,
        ...prev,
      ]);
    }

    resetForm();

    // Firestore chạy nền
    const saveTask = isEditing
      ? s.handleUpdateProduct(previousEditingId, data)
      : s.handleAddProduct(data);

    Promise.resolve(saveTask)
      .then((result) => {
        if (result === false) {
          throw new Error('Lưu sản phẩm thất bại.');
        }

        s.showToast(
          isEditing
            ? 'Cập nhật sản phẩm thành công!'
            : 'Thêm sản phẩm thành công!',
          'success'
        );
      })
      .catch((error) => {
        console.error('Lỗi lưu sản phẩm:', error);

        // Khôi phục dữ liệu khi Firestore thất bại
        setLocalProducts(previousProducts);

        s.showToast('Không thể lưu sản phẩm!', 'error');
      })
      .finally(() => {
        savingRef.current = false;
        setSaving(false);
      });
  };

  // THÊM NHÓM - ĐÓNG DIALOG VÀ CẬP NHẬT NGAY
  const handleAddCategory = (e) => {
    e.preventDefault();

    if (savingCategoryRef.current) return;

    const category = String(newCategoryName || '')
      .trim()
      .replace(/\s+/g, ' ');

    if (!category) {
      s.showToast('Vui lòng nhập tên nhóm thực đơn!', 'error');
      return;
    }

    const exists = categories.some(
      (item) => compareCategory(item) === compareCategory(category)
    );

    if (exists) {
      s.showToast('Nhóm thực đơn đã tồn tại!', 'error');
      return;
    }

    const previousCategories = localCategories;

    savingCategoryRef.current = true;
    setSavingCategory(true);

    // Cập nhật giao diện ngay
    setLocalCategories((prev) => [
      ...prev,
      {
        name: category,
        active: true,
      },
    ]);

    setForm((prev) => ({
      ...prev,
      category,
    }));

    // Đóng dialog ngay
    setNewCategoryName('');
    setShowCategoryForm(false);

    // Firestore chạy nền
    Promise.resolve()
      .then(() => s.handleAddCategory(category))
      .then((result) => {
        if (result === false) {
          throw new Error('Thêm nhóm thất bại.');
        }

        s.showToast('Thêm nhóm thực đơn thành công!', 'success');
      })
      .catch((error) => {
        console.error('Lỗi thêm nhóm thực đơn:', error);

        setLocalCategories(previousCategories);

        setForm((prev) => ({
          ...prev,
          category:
            prev.category === category
              ? categories[0] || 'Khác'
              : prev.category,
        }));

        s.showToast('Không thể thêm nhóm thực đơn!', 'error');
      })
      .finally(() => {
        savingCategoryRef.current = false;
        setSavingCategory(false);
      });
  };

  // Mở dialog xóa sản phẩm
  const handleDelete = (product) => {
    if (deletingRef.current || savingRef.current) return;

    setDeleteTarget({
      type: 'product',
      item: product,
    });
  };

  // Mở dialog xóa nhóm
  const handleDeleteCategory = (category) => {
    if (deletingRef.current || savingRef.current) return;

    setDeleteTarget({
      type: 'category',
      item: category,
    });
  };

  // Đóng dialog xóa
  const closeDeleteDialog = () => {
    if (deletingRef.current) return;
    setDeleteTarget(null);
  };

  // XÓA - ĐÓNG DIALOG VÀ CẬP NHẬT GIAO DIỆN NGAY
  const confirmDelete = () => {
    if (!deleteTarget || deletingRef.current) return;

    const target = deleteTarget;

    const previousProducts = localProducts;
    const previousCategories = localCategories;

    deletingRef.current = true;
    setDeleting(true);

    if (target.type === 'category') {
      setDeletingCategory(target.item);
    }

    // Đóng dialog xác nhận ngay
    setDeleteTarget(null);

    // Cập nhật giao diện ngay
    if (target.type === 'product') {
      setLocalProducts((prev) =>
        prev.filter((item) => item.id !== target.item.id)
      );

      if (editingId === target.item.id) {
        resetForm();
      }
    } else {
      const categoryName = target.item;

      setLocalCategories((prev) =>
        prev.filter((item) => {
          const name =
            typeof item === 'string' ? item : item?.name;

          return compareCategory(name) !==
            compareCategory(categoryName);
        })
      );

      // Xóa sản phẩm thuộc nhóm khỏi giao diện
      setLocalProducts((prev) =>
        prev.filter(
          (item) =>
            compareCategory(item.category) !==
            compareCategory(categoryName)
        )
      );

      if (
        editingId &&
        compareCategory(form.category) ===
          compareCategory(categoryName)
      ) {
        resetForm();
      }
    }

    // Firestore chạy nền
    const deleteTask =
      target.type === 'product'
        ? () => s.handleDeleteProduct(target.item.id)
        : () => s.handleDeleteCategory(target.item);

    Promise.resolve()
      .then(deleteTask)
      .then((result) => {
        if (result === false) {
          throw new Error('Xóa dữ liệu thất bại.');
        }

        s.showToast(
          target.type === 'product'
            ? 'Xóa sản phẩm thành công!'
            : 'Xóa nhóm thực đơn thành công!',
          'success'
        );
      })
      .catch((error) => {
        console.error('Lỗi xóa dữ liệu:', error);

        // Khôi phục dữ liệu nếu Firestore thất bại
        setLocalProducts(previousProducts);
        setLocalCategories(previousCategories);

        s.showToast('Không thể xóa dữ liệu!', 'error');
      })
      .finally(() => {
        deletingRef.current = false;
        setDeleting(false);
        setDeletingCategory(null);
      });
  };

  const isDeletingCategory = deleteTarget?.type === 'category';

  const deleteItemName = isDeletingCategory
    ? deleteTarget?.item || ''
    : deleteTarget?.item?.name || '';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3">
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}
        <header className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
              <Package size={19} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-800">
                Quản lý thực đơn
              </h2>

              <p className="text-xs text-slate-400">
                Quản lý nhóm thực đơn và thông tin sản phẩm
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            aria-label="Đóng"
          >
            <X size={19} />
          </button>
        </header>

        {/* NỘI DUNG */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-3 sm:p-4">

          {/* NHÓM THỰC ĐƠN */}
          <section className="rounded-xl border border-slate-200 bg-white p-2.5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                  <Folder size={16} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Nhóm thực đơn
                  </h3>

                  <p className="text-xs text-slate-400">
                    Các nhóm sản phẩm đang quản lý
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                  {categories.length} nhóm
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setNewCategoryName('');
                    setShowCategoryForm(true);
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-[#1766b1] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#125493] active:scale-95"
                >
                  <Plus size={14} />
                  Thêm nhóm
                </button>
              </div>
            </div>

            {categories.length > 0 ? (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {categories.map((category) => {
                  const categoryName =
                    typeof category === 'string'
                      ? category
                      : category.name;

                  return (
                    <div
                      key={categoryName}
                      className="relative w-fit min-w-[100px] max-w-[240px] shrink-0 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 pr-9 transition hover:border-blue-300 hover:bg-blue-100"
                    >
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(categoryName)}
                        disabled={deleting}
                        title="Xóa nhóm"
                        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md text-rose-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
                      >
                        <X size={15} strokeWidth={2.5} />
                      </button>

                      <div
                        className="whitespace-normal break-words text-sm font-semibold text-slate-700"
                        title={categoryName}
                      >
                        {categoryName}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 py-5 text-center">
                <Folder
                  size={22}
                  className="mx-auto mb-1.5 text-slate-300"
                />
                <p className="text-xs text-slate-400">
                  Chưa có nhóm thực đơn.
                </p>
              </div>
            )}
          </section>

          {/* FORM VÀ DANH SÁCH SẢN PHẨM */}
          <div className="grid min-h-0 gap-3 lg:grid-cols-5">

            {/* CỘT TRÁI: FORM SẢN PHẨM */}
            <form
              onSubmit={handleSave}
              className="h-fit space-y-3 rounded-xl border border-slate-200 bg-white p-3 lg:col-span-2"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                    <Tag size={16} />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      {editingId
                        ? 'Cập nhật sản phẩm'
                        : 'Thông tin sản phẩm'}
                    </h3>

                    <p className="text-[11px] text-slate-400">
                      {editingId
                        ? 'Đang chọn sản phẩm để chỉnh sửa'
                        : 'Thông tin món trong thực đơn'}
                    </p>
                  </div>
                </div>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    Hủy sửa
                  </button>
                )}
              </div>

              {/* TÊN SẢN PHẨM */}
              <label className={labelClass}>
                Tên sản phẩm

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
                  className={inputClass}
                />
              </label>

              {/* NHÓM THỰC ĐƠN */}
              <label className={labelClass}>
                Nhóm thực đơn

                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                  className={inputClass}
                >
                  <option value="">Chọn nhóm thực đơn</option>

                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              {/* GIÁ BÁN */}
              <label className={labelClass}>
                Giá bán cơ bản (VNĐ)

                <input
                  type="text"
                  inputMode="numeric"
                  value={
                    form.basePrice === '' || form.basePrice === null
                      ? ''
                      : Number(form.basePrice).toLocaleString('vi-VN')
                  }
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    setForm((prev) => ({
                      ...prev,
                      basePrice: value === '' ? '' : Number(value),
                    }));
                  }}
                  placeholder="Nhập giá bán"
                  className={inputClass}
                />
              </label>

              {/* BIỂU TƯỢNG */}
              <section>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label className={labelClass}>
                    Biểu tượng sản phẩm
                  </label>

                  <span className="text-[11px] text-slate-400">
                    Đã chọn: {form.image}
                  </span>
                </div>

                <div className="mb-2 flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-2xl">
                    {form.image}
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      Biểu tượng hiện tại
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Chọn biểu tượng bên dưới để thay đổi
                    </p>
                  </div>
                </div>

                <div className="relative mb-2">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={iconKeyword}
                    onChange={(e) => setIconKeyword(e.target.value)}
                    placeholder="Tìm nhóm biểu tượng..."
                    className={`${inputClass} pl-9`}
                  />
                </div>

                <div className="max-h-56 space-y-3 overflow-y-auto rounded-lg border border-slate-200 p-2.5">
                  {filteredIconGroups.map((group) => (
                    <div key={group.id}>
                      <p className="mb-2 text-xs font-bold text-slate-600">
                        {group.label}
                      </p>

                      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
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
                            className={`flex h-9 items-center justify-center rounded-lg border text-xl transition ${
                              form.image === icon
                                ? 'border-[#1766b1] bg-blue-50 ring-1 ring-blue-100'
                                : 'border-slate-100 bg-white hover:border-blue-200 hover:bg-blue-50'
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
              </section>

              {/* NÚT THÊM / CẬP NHẬT SẢN PHẨM */}
              <div className="flex gap-2 border-t border-slate-100 pt-3">
                <button
                  type="submit"
                  disabled={saving || deleting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1766b1] px-3 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#125493] disabled:opacity-50"
                >
                  <Save size={16} />

                  {saving
                    ? 'Đang lưu...'
                    : editingId
                      ? 'Lưu thay đổi'
                      : 'Thêm sản phẩm'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    Hủy
                  </button>
                )}
              </div>
            </form>

            {/* CỘT PHẢI: DANH SÁCH SẢN PHẨM */}
            <section className="min-w-0 space-y-2.5 lg:col-span-3">

              {/* THANH TÌM KIẾM */}
              <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                      <Package size={16} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        Danh sách sản phẩm
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        {products.length} sản phẩm
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative mt-2">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Tìm sản phẩm..."
                    className={`${inputClass} mt-0 pl-9`}
                  />
                </div>
              </div>

              {/* BẢNG SẢN PHẨM */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                      <tr>
                        <th className="px-3 py-2.5">
                          Sản phẩm
                        </th>

                        <th className="whitespace-nowrap px-3 py-2.5 text-right">
                          Giá bán
                        </th>

                        <th className="px-3 py-2.5 text-center">
                          Trạng thái
                        </th>

                        <th className="px-3 py-2.5 text-right">
                          Thao tác
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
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
                                ? 'bg-blue-50 ring-1 ring-inset ring-blue-200'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="min-w-36 px-3 py-2.5">
                              <div className="flex items-center gap-2">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-xl">
                                  {product.image || '☕'}
                                </span>

                                <div className="min-w-0">
                                  <p
                                    className={`truncate font-semibold ${
                                      isInactive
                                        ? 'text-slate-400'
                                        : 'text-slate-800'
                                    }`}
                                  >
                                    {product.name}
                                  </p>

                                  <p className="truncate text-xs text-slate-400">
                                    {product.category}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-3 py-2.5 text-right text-sm font-bold tabular-nums text-slate-700">
                              {formatVND(product.basePrice)}
                            </td>

                            <td className="px-3 py-2.5 text-center">
                              <span
                                className={`whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-semibold ${
                                  isInactive
                                    ? 'bg-slate-100 text-slate-500'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {isInactive ? 'Ngừng bán' : 'Đang bán'}
                              </span>
                            </td>

                            <td
                              className="whitespace-nowrap px-3 py-2.5 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                disabled={deleting || saving}
                                onClick={() => handleDelete(product)}
                                title="Xóa vĩnh viễn sản phẩm"
                                className="rounded-lg p-1.5 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
                              >
                                <Trash2 size={16} />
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

                              <span className="text-xs">
                                Không có sản phẩm phù hợp.
                              </span>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className="px-1 text-[11px] text-slate-400">
                Bấm vào dòng sản phẩm để chỉnh sửa. Sản phẩm đã ngừng bán vẫn có thể được xóa vĩnh viễn.
              </p>
            </section>
          </div>
        </div>
      </div>

      {/* DIALOG THÊM NHÓM */}
      {showCategoryForm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleAddCategory}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                  <Folder size={16} />
                </div>

                <h3 className="text-sm font-bold text-slate-800">
                  Thêm nhóm thực đơn
                </h3>
              </div>

              <button
                type="button"
                disabled={savingCategory}
                onClick={() => {
                  setShowCategoryForm(false);
                  setNewCategoryName('');
                }}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4">
              <label className={labelClass}>
                Tên nhóm mới

                <input
                  autoFocus
                  required
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Ví dụ: Cà phê, Trà sữa..."
                  className={inputClass}
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3">
              <button
                type="button"
                disabled={savingCategory}
                onClick={() => {
                  setShowCategoryForm(false);
                  setNewCategoryName('');
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
              >
                Hủy
              </button>

              <button
                type="submit"
                disabled={savingCategory}
                className="flex items-center gap-1.5 rounded-lg bg-[#1766b1] px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#125493] disabled:opacity-50"
              >
                <Plus size={14} />
                {savingCategory ? 'Đang thêm...' : 'Thêm nhóm'}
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
            ? 'Nhóm thực đơn và toàn bộ sản phẩm thuộc nhóm sẽ bị xóa vĩnh viễn khỏi hệ thống. Thao tác này không thể hoàn tác.'
            : 'Sản phẩm sẽ bị xóa vĩnh viễn khỏi hệ thống và danh sách thực đơn. Thao tác này không thể hoàn tác.'
        }
        itemName={deleteItemName}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
