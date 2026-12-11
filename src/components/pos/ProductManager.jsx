import React, { useEffect, useMemo, useRef, useState } from 'react';

import {
  X,
  Save,
  Search,
  Trash2,
  Package,
  Plus,
  Tag,
  Check,
  Image as ImageIcon,
  Smile,
} from 'lucide-react';

import { formatVND } from '../../utils/formatters';
import ConfirmDeleteDialog from '../../dialogs/ConfirmDeleteDialog';

const EMPTY_PRODUCT = {
  name: '',
  category: '',
  basePrice: 0,
  image: '☕',
};

// =====================================================
// DANH SÁCH ẢNH SẢN PHẨM (CHỈ LẤY TỪ /src/assets/images/products/)
// =====================================================
const imageModules = import.meta.glob(
  '/src/assets/images/products/*.{png,jpg,jpeg,webp,svg}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
);

const PRODUCT_IMAGES = Object.entries(imageModules)
  .map(([path, src]) => {
    const fileName = path.split('/').pop() || '';
    const rawName = fileName.replace(/\.[^/.]+$/, '');
    const label = rawName
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    return {
      id: rawName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: rawName,
      label: label || fileName,
      fileName,
      src,
    };
  })
  .sort((a, b) => a.label.localeCompare(b.label, 'vi'));

const ASSET_IMAGE_LOOKUP = PRODUCT_IMAGES.reduce((acc, item) => {
  acc[item.src.toLowerCase()] = item.src;
  acc[item.fileName.toLowerCase()] = item.src;
  acc[item.name.toLowerCase()] = item.src;
  acc[item.label.toLowerCase()] = item.src;
  acc[`/src/assets/images/products/${item.fileName}`.toLowerCase()] = item.src;
  acc[`/images/products/${item.fileName}`.toLowerCase()] = item.src;
  return acc;
}, {});

const resolveAssetImage = (value) => {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  if (
    /^https?:\/\//i.test(trimmed) ||
    /^data:image\//i.test(trimmed) ||
    /^blob:/i.test(trimmed)
  ) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  if (ASSET_IMAGE_LOOKUP[lower]) {
    return ASSET_IMAGE_LOOKUP[lower];
  }

  const fileName = lower.split('/').pop() || '';
  const baseName = fileName.replace(/\.[^/.]+$/, '');
  if (ASSET_IMAGE_LOOKUP[fileName]) {
    return ASSET_IMAGE_LOOKUP[fileName];
  }
  if (ASSET_IMAGE_LOOKUP[baseName]) {
    return ASSET_IMAGE_LOOKUP[baseName];
  }

  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  return '';
};

const inputClass =
  'mt-1 h-9 w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:bg-white focus:ring-2 focus:ring-blue-100';

const inlineInputClass =
  'h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:bg-white focus:ring-2 focus:ring-blue-100';

const labelClass =
  'block text-xs font-bold uppercase tracking-wider text-slate-500';

const compareCategory = (value) =>
  String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

// =====================================================
// HIỂN THỊ ẢNH HOẶC BIỂU TƯỢNG SẢN PHẨM
// =====================================================
function ProductVisual({ value, className = '' }) {
  const [imageError, setImageError] = useState(false);

  const assetUrl = resolveAssetImage(value);

  useEffect(() => {
    setImageError(false);
  }, [value, assetUrl]);

  if (assetUrl && !imageError) {
    return (
      <img
        src={assetUrl}
        alt="Sản phẩm"
        loading="lazy"
        className={`${className} object-contain`}
        onError={() => setImageError(true)}
      />
    );
  }

  const isEmojiOrText =
    typeof value === 'string' &&
    value.trim() !== '' &&
    !/^https?:\/\//i.test(value.trim()) &&
    !value.trim().startsWith('/') &&
    !/^data:image\//i.test(value.trim());

  return (
    <span className={`${className} flex items-center justify-center`}>
      {isEmojiOrText ? value.trim() : '☕'}
    </span>
  );
}

// =====================================================
// PRODUCT MANAGER
// =====================================================
export default function ProductManager({ s, onClose }) {
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState(null);

  const [keyword, setKeyword] = useState('');
  const [mediaTab, setMediaTab] = useState(
    PRODUCT_IMAGES.length > 0 ? 'images' : 'icons'
  );
  const [mediaKeyword, setMediaKeyword] = useState('');

  const [saving, setSaving] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);

  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [localCategories, setLocalCategories] = useState(
    s.categories || []
  );

  const [localProducts, setLocalProducts] = useState(
    s.menu || []
  );

  const savingRef = useRef(false);
  const savingCategoryRef = useRef(false);
  const deletingRef = useRef(false);

  useEffect(() => {
    setLocalCategories(s.categories || []);
  }, [s.categories]);

  useEffect(() => {
    setLocalProducts(s.menu || []);
  }, [s.menu]);

  const categories = useMemo(() => {
    return (localCategories || [])
      .filter((item) => item && item.active !== false)
      .map((item) =>
        typeof item === 'string' ? item : item.name
      )
      .filter((name) => name && name !== 'Tất cả');
  }, [localCategories]);

  useEffect(() => {
    setForm((prev) => {
      if (prev.category) return prev;

      return {
        ...prev,
        category: categories[0] || '',
      };
    });
  }, [categories]);

  const products = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    return (localProducts || []).filter((item) =>
      (item.name || '').toLowerCase().includes(search)
    );
  }, [localProducts, keyword]);

  const filteredProductImages = useMemo(() => {
    const search = mediaKeyword.trim().toLowerCase();

    if (!search) return PRODUCT_IMAGES;

    return PRODUCT_IMAGES.filter((item) =>
      `${item.label} ${item.fileName}`.toLowerCase().includes(search)
    );
  }, [mediaKeyword]);

  const filteredIconGroups = useMemo(() => {
    const groups = s.ICON_BANK || [];
    const search = mediaKeyword.trim().toLowerCase();

    if (!search) return groups;

    return groups
      .map((group) => ({
        ...group,
        icons: (group.icons || []).filter((icon) =>
          `${group.label} ${icon}`.toLowerCase().includes(search)
        ),
      }))
      .filter((group) => group.icons.length);
  }, [s.ICON_BANK, mediaKeyword]);

  const resetForm = () => {
    setForm({
      ...EMPTY_PRODUCT,
      category: categories[0] || 'Khác',
    });

    setEditingId(null);
    setMediaKeyword('');
  };

  const handleEdit = (product) => {
    if (deletingRef.current || savingRef.current) return;

    setEditingId(product.id);

    const matchedAsset = resolveAssetImage(product.image);

    setForm({
      name: product.name || '',
      category: product.category || 'Khác',
      basePrice: product.basePrice ?? 0,
      image: matchedAsset || product.image || '☕',
    });

    setMediaTab(matchedAsset ? 'images' : 'icons');
    setMediaKeyword('');
  };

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

    const matchedAsset = resolveAssetImage(form.image);

    const data = {
      ...form,
      name: form.name.trim(),
      category: form.category,
      basePrice: Number(form.basePrice),
      image: matchedAsset || form.image || '☕',
    };

    const isEditing = Boolean(editingId);
    const previousProducts = localProducts;
    const previousEditingId = editingId;

    savingRef.current = true;
    setSaving(true);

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
        setLocalProducts(previousProducts);
        s.showToast('Không thể lưu sản phẩm!', 'error');
      })
      .finally(() => {
        savingRef.current = false;
        setSaving(false);
      });
  };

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
      (item) =>
        compareCategory(item) === compareCategory(category)
    );

    if (exists) {
      s.showToast('Nhóm thực đơn đã tồn tại!', 'error');
      return;
    }

    const previousCategories = localCategories;

    savingCategoryRef.current = true;
    setSavingCategory(true);

    setLocalCategories((prev) => [
      ...prev,
      { name: category, active: true },
    ]);

    setForm((prev) => ({
      ...prev,
      category,
    }));

    setNewCategoryName('');
    setShowCategoryForm(false);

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

  const handleDelete = (product) => {
    if (deletingRef.current || savingRef.current) return;

    setDeleteTarget({
      type: 'product',
      item: product,
    });
  };

  const handleDeleteCategory = (category) => {
    if (deletingRef.current || savingRef.current) return;

    setDeleteTarget({
      type: 'category',
      item: category,
    });
  };

  const closeDeleteDialog = () => {
    if (deletingRef.current) return;
    setDeleteTarget(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget || deletingRef.current) return;

    const target = deleteTarget;

    const previousProducts = localProducts;
    const previousCategories = localCategories;

    deletingRef.current = true;
    setDeleting(true);
    setDeleteTarget(null);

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

          return (
            compareCategory(name) !==
            compareCategory(categoryName)
          );
        })
      );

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

        setLocalProducts(previousProducts);
        setLocalCategories(previousCategories);

        s.showToast('Không thể xóa dữ liệu!', 'error');
      })
      .finally(() => {
        deletingRef.current = false;
        setDeleting(false);
      });
  };

  const isDeletingCategory =
    deleteTarget?.type === 'category';

  const deleteItemName = isDeletingCategory
    ? deleteTarget?.item || ''
    : deleteTarget?.item?.name || '';

  const activeAssetUrl = resolveAssetImage(form.image);

  return (
    <>
      <div
        className="fixed inset-0 z-[100] flex w-screen max-w-[100vw] items-end justify-center overflow-hidden bg-slate-950/60 backdrop-blur-[1px] sm:items-center sm:p-3"
        onMouseDown={(e) => {
          if (
            e.target === e.currentTarget &&
            !saving &&
            !deleting
          ) {
            onClose();
          }
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quản lý thực đơn"
          className="flex h-[95dvh] w-full max-w-[100vw] min-w-0 flex-col overflow-hidden overflow-x-hidden rounded-t-2xl bg-slate-50 shadow-2xl sm:h-[92dvh] sm:max-w-6xl sm:rounded-2xl"
          style={{
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          {/* HEADER */}
          <header className="flex w-full max-w-full shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-3 py-2.5 sm:px-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                <Package size={17} />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-bold leading-tight text-slate-900">
                  Quản lý thực đơn
                </h2>
                <p className="truncate text-[11px] text-slate-400">
                  Nhóm thực đơn &amp; danh sách sản phẩm POS
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={saving || deleting}
              aria-label="Đóng"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 active:scale-95 disabled:opacity-50"
            >
              <X size={18} />
            </button>
          </header>

          {/* BODY */}
          <div className="flex min-h-0 w-full max-w-full flex-1 flex-col gap-2.5 overflow-y-auto overflow-x-hidden p-2.5 sm:p-3">

            {/* NHÓM THỰC ĐƠN */}
            <section className="w-full max-w-full shrink-0 min-w-0 overflow-hidden rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200/70">
              {showCategoryForm && (
                <form
                  onSubmit={handleAddCategory}
                  className="mb-1.5 flex w-full max-w-full items-center gap-1.5 rounded-lg bg-blue-50/80 p-1.5 ring-1 ring-blue-200"
                >
                  <input
                    autoFocus
                    value={newCategoryName}
                    onChange={(e) =>
                      setNewCategoryName(e.target.value)
                    }
                    placeholder="Tên nhóm mới..."
                    className="h-7 min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 outline-none focus:border-[#1766b1]"
                  />

                  <button
                    type="submit"
                    disabled={savingCategory}
                    className="flex h-7 shrink-0 items-center gap-1 rounded-md bg-[#1766b1] px-2.5 text-xs font-bold text-white disabled:opacity-50"
                  >
                    <Check size={13} />
                    {savingCategory ? 'Lưu...' : 'Lưu'}
                  </button>
                </form>
              )}

              <div className="flex w-full max-w-full min-w-0 items-center gap-1.5">
                <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5">
                  {categories.length > 0 ? (
                    categories.map((category) => {
                      const categoryName =
                        typeof category === 'string'
                          ? category
                          : category.name;

                      const selectedInForm =
                        form.category === categoryName;

                      return (
                        <div
                          key={categoryName}
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              category: categoryName,
                            }))
                          }
                          className={`flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border pl-2.5 pr-1 text-xs font-bold transition ${
                            selectedInForm
                              ? 'border-[#1766b1] bg-blue-50 text-[#1766b1]'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span className="max-w-[120px] truncate sm:max-w-[160px]">
                            {categoryName}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteCategory(categoryName);
                            }}
                            disabled={deleting}
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      );
                    })
                  ) : (
                    <span className="truncate text-xs text-slate-400">
                      Chưa có nhóm thực đơn nào.
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setNewCategoryName('');
                    setShowCategoryForm((prev) => !prev);
                  }}
                  className="flex h-7 shrink-0 items-center gap-1 rounded-lg bg-[#1766b1] px-2 text-xs font-bold text-white sm:px-2.5"
                >
                  <Plus size={13} />
                  {showCategoryForm ? 'Đóng' : 'Thêm nhóm'}
                </button>
              </div>
            </section>

            {/* FORM VÀ DANH SÁCH */}
            <div className="flex min-h-0 w-full max-w-full min-w-0 flex-1 flex-col gap-2.5 lg:flex-row lg:items-stretch">

              {/* FORM SẢN PHẨM */}
              <form
                onSubmit={handleSave}
                className="flex min-h-0 w-full max-w-full min-w-0 flex-col justify-between gap-2.5 overflow-x-hidden rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-slate-200/70 sm:p-3 lg:w-[460px] lg:shrink-0 xl:w-[500px]"
              >
                <div className="flex min-h-0 w-full max-w-full flex-1 flex-col gap-2.5 overflow-y-auto overflow-x-hidden pr-0.5">
                  <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                        <Tag size={15} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-900">
                          {editingId
                            ? 'CẬP NHẬT SẢN PHẨM'
                            : 'THÊM SẢN PHẨM'}
                        </h3>

                        <p className="truncate text-[11px] text-slate-400">
                          {editingId
                            ? 'Đang chỉnh sửa món đã chọn'
                            : 'Nhập thông tin món vào thực đơn'}
                        </p>
                      </div>
                    </div>

                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                      >
                        Hủy sửa
                      </button>
                    )}
                  </div>

                  {/* NHÓM THỰC ĐƠN */}
                  <div className="flex w-full max-w-full shrink-0 min-w-0 flex-wrap items-center gap-1.5 sm:flex-nowrap sm:gap-2.5">
                    <span className={`${labelClass} shrink-0 normal-case`}>
                      Nhóm thực đơn
                    </span>

                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      className={inlineInputClass}
                    >
                      <option value="">Chọn nhóm</option>

                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* TÊN SẢN PHẨM VÀ GIÁ BÁN */}
                  <div className="grid w-full shrink-0 grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <label className="block min-w-0">
                      <span className={`${labelClass} normal-case`}>
                        Tên sản phẩm
                      </span>

                      <input
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder="VD: Trà mãng cầu"
                        className={inputClass}
                      />
                    </label>

                    <label className="block min-w-0">
                      <span className={`${labelClass} normal-case`}>
                        Giá bán (VNĐ)
                      </span>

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
                        placeholder="0"
                        className={`${inputClass} text-right font-bold tabular-nums`}
                      />
                    </label>
                  </div>

                  {/* HÌNH / BIỂU TƯỢNG (2 TAB + KHÔNG GIAN LỚN) */}
                  <section className="flex min-h-[280px] w-full max-w-full flex-1 min-w-0 flex-col rounded-xl border border-slate-200 bg-slate-50/50 p-2.5">
                    {/* THANH XEM TRƯỚC + 2 TAB */}
                    <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
                          <ProductVisual
                            value={form.image}
                            className="h-full w-full p-1 text-2xl"
                          />
                        </div>

                        <div className="min-w-0">
                          <span className={`${labelClass} normal-case`}>
                            {activeAssetUrl ? 'Hình sản phẩm' : 'Biểu tượng'}
                          </span>
                          <p className="max-w-[140px] truncate text-xs font-semibold text-slate-700">
                            {activeAssetUrl
                              ? PRODUCT_IMAGES.find((img) => img.src === activeAssetUrl)?.label ||
                                'Đã chọn ảnh'
                              : `Đang chọn: ${form.image || '☕'}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 rounded-lg bg-slate-200/70 p-0.5 text-xs font-bold">
                        <button
                          type="button"
                          onClick={() => {
                            setMediaTab('images');
                            setMediaKeyword('');
                          }}
                          className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                            mediaTab === 'images'
                              ? 'bg-white text-[#1766b1] shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <ImageIcon size={13} />
                          Hình ({PRODUCT_IMAGES.length})
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setMediaTab('icons');
                            setMediaKeyword('');
                          }}
                          className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                            mediaTab === 'icons'
                              ? 'bg-white text-[#1766b1] shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Smile size={13} />
                          Biểu tượng
                        </button>
                      </div>
                    </div>

                    {/* Ô TÌM KIẾM TRONG TAB */}
                    <div className="relative mb-2 shrink-0">
                      <Search
                        size={14}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        value={mediaKeyword}
                        onChange={(e) => setMediaKeyword(e.target.value)}
                        placeholder={
                          mediaTab === 'images'
                            ? 'Tìm tên hình ảnh trong products...'
                            : 'Tìm biểu tượng cảm xúc...'
                        }
                        className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 text-xs font-medium text-slate-800 outline-none focus:border-[#1766b1]"
                      />
                    </div>

                    {/* NỘI DUNG TAB */}
                    {mediaTab === 'images' ? (
                      <div className="min-h-[190px] flex-1 overflow-y-auto rounded-lg border border-slate-200/90 bg-white p-2">
                        {filteredProductImages.length > 0 ? (
                          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {filteredProductImages.map((img) => {
                              const selected =
                                form.image === img.src ||
                                resolveAssetImage(form.image) === img.src;

                              return (
                                <button
                                  key={img.id + img.fileName}
                                  type="button"
                                  onClick={() =>
                                    setForm((prev) => ({
                                      ...prev,
                                      image: img.src,
                                    }))
                                  }
                                  title={img.label}
                                  className={`flex flex-col items-center rounded-xl border p-1.5 text-center transition ${
                                    selected
                                      ? 'border-[#1766b1] bg-blue-50/80 ring-1 ring-[#1766b1]'
                                      : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50'
                                  }`}
                                >
                                  <div className="flex h-16 w-full items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                                    <img
                                      src={img.src}
                                      alt={img.label}
                                      loading="lazy"
                                      className="h-full w-full object-contain p-1"
                                    />
                                  </div>

                                  <span
                                    className={`mt-1 line-clamp-1 w-full text-[11px] leading-tight ${
                                      selected
                                        ? 'font-bold text-[#1766b1]'
                                        : 'font-medium text-slate-600'
                                    }`}
                                  >
                                    {img.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="flex h-full min-h-[150px] items-center justify-center p-3 text-center text-xs text-slate-400">
                            {mediaKeyword
                              ? 'Không tìm thấy hình ảnh phù hợp.'
                              : 'Chưa có ảnh trong /src/assets/images/products/'}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="min-h-[190px] flex-1 space-y-2.5 overflow-y-auto rounded-lg border border-slate-200/90 bg-white p-2.5">
                        {filteredIconGroups.map((group) => (
                          <div key={group.id}>
                            <p className="mb-1.5 text-[11px] font-bold text-slate-500">
                              {group.label}
                            </p>

                            <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-8">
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
                                      ? 'border-[#1766b1] bg-blue-50 ring-1 ring-[#1766b1]'
                                      : 'border-slate-100 hover:bg-slate-100'
                                  }`}
                                >
                                  {icon}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}

                        {!filteredIconGroups.length && (
                          <div className="flex h-full min-h-[150px] items-center justify-center p-3 text-center text-xs text-slate-400">
                            Không tìm thấy biểu tượng phù hợp.
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                </div>

                {/* NÚT LƯU */}
                <button
                  type="submit"
                  disabled={saving || deleting}
                  className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1766b1] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#12518e] active:scale-[0.99] disabled:opacity-50"
                >
                  <Save size={15} />

                  {saving
                    ? 'Đang lưu...'
                    : editingId
                      ? 'Lưu cập nhật'
                      : 'Thêm sản phẩm'}
                </button>
              </form>

              {/* DANH SÁCH SẢN PHẨM */}
              <section className="flex min-h-[260px] w-full max-w-full min-w-0 flex-1 flex-col overflow-hidden rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-slate-200/70 sm:p-3">
                <div className="mb-2.5 flex w-full max-w-full shrink-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-2">
                    <h3 className="truncate text-sm font-bold text-slate-900">
                      DANH SÁCH SẢN PHẨM
                    </h3>

                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-extrabold tabular-nums text-slate-600">
                      {products.length}
                    </span>
                  </div>

                  <div className="relative w-full min-w-0 sm:w-56">
                    <Search
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder="Tìm sản phẩm..."
                      className="h-8 w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="min-h-0 w-full max-w-full flex-1 space-y-1.5 overflow-y-auto overflow-x-hidden pr-0.5">
                  {products.map((product) => {
                    const isEditingItem = editingId === product.id;

                    return (
                      <div
                        key={product.id}
                        className={`flex w-full max-w-full min-w-0 items-center justify-between gap-2 rounded-xl border p-2 transition ${
                          isEditingItem
                            ? 'border-[#1766b1] bg-blue-50/40'
                            : 'border-slate-200/70 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                            <ProductVisual
                              value={product.image}
                              className="h-full w-full p-1 text-2xl"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-slate-900">
                              {product.name}
                            </p>

                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs">
                              <span className="max-w-[130px] truncate rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                {product.category || 'Khác'}
                              </span>

                              <span className="font-extrabold tabular-nums text-[#1766b1]">
                                {formatVND(product.basePrice)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(product)}
                            disabled={saving || deleting}
                            className="h-8 shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-[#1766b1] disabled:opacity-50"
                          >
                            Sửa
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            disabled={saving || deleting}
                            aria-label={`Xóa ${product.name}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {!products.length && (
                    <div className="flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
                      <Package size={24} className="mb-1.5 text-slate-300" />
                      <p className="text-xs font-bold text-slate-600">
                        Không có sản phẩm phù hợp
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Thử từ khóa khác hoặc thêm sản phẩm mới bên trái.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        title={
          isDeletingCategory
            ? 'Xóa nhóm thực đơn'
            : 'Xóa sản phẩm'
        }
        message={
          isDeletingCategory
            ? `Bạn có chắc muốn xóa nhóm "${deleteItemName}" và các sản phẩm thuộc nhóm này không?`
            : `Bạn có chắc muốn xóa sản phẩm "${deleteItemName}" khỏi thực đơn không?`
        }
        confirmText="Xóa"
        cancelText="Hủy"
        loading={deleting}
        onCancel={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </>
  );
}