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
  ChevronDown,
  ChevronUp,
  Layers,
} from 'lucide-react';

import { formatVND } from '../../utils/formatters';
import ConfirmDeleteDialog from '../../dialogs/ConfirmDeleteDialog';

const EMPTY_PRODUCT = {
  name: '',
  category: '',
  basePrice: 0,
  image: '☕',
  ingredients: [],
};

// =====================================================
// DANH SÁCH ẢNH SẢN PHẨM (CHỈ LẤY TỪ /src/assets/)
// =====================================================
const imageModules = import.meta.glob(
  '/src/assets/images/products/*.{png,jpg,jpeg,webp,svg}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
);

const PRODUCT_IMAGES = Object.entries(imageModules).map(([path, src]) => {
  const fileName = path.split('/').pop() || '';
  const name = fileName.replace(/\.[^/.]+$/, '');

  return {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name,
    fileName,
    src,
  };
});

const ASSET_IMAGE_LOOKUP = PRODUCT_IMAGES.reduce((acc, item) => {
  acc[item.src.toLowerCase()] = item.src;
  acc[item.fileName.toLowerCase()] = item.src;
  acc[item.name.toLowerCase()] = item.src;
  acc[`/src/assets/images/products/${item.fileName}`.toLowerCase()] = item.src;
  acc[`/images/products/${item.fileName}`.toLowerCase()] = item.src;
  return acc;
}, {});

const resolveAssetImage = (value) => {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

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
// HIỂN THỊ ẢNH TỪ ASSETS HOẶC BIỂU TƯỢNG SẢN PHẨM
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
  const [iconKeyword, setIconKeyword] = useState('');
  const [imageKeyword, setImageKeyword] = useState('');
  const [isIconExpanded, setIsIconExpanded] = useState(false);

  const [selectedMaterialId, setSelectedMaterialId] = useState('');
  const [materialQty, setMaterialQty] = useState(1);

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

  const materials = useMemo(() => {
    return s.materials || s.inventory || [];
  }, [s.materials, s.inventory]);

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
    const search = imageKeyword.trim().toLowerCase();

    if (!search) return PRODUCT_IMAGES;

    return PRODUCT_IMAGES.filter((item) =>
      item.name.toLowerCase().includes(search)
    );
  }, [imageKeyword]);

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

  const resetForm = () => {
    setForm({
      ...EMPTY_PRODUCT,
      category: categories[0] || 'Khác',
      ingredients: [],
    });

    setEditingId(null);
    setIconKeyword('');
    setImageKeyword('');
    setIsIconExpanded(false);
    setSelectedMaterialId('');
    setMaterialQty(1);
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
      ingredients: Array.isArray(product.ingredients)
        ? product.ingredients
        : [],
    });

    setIconKeyword('');
    setImageKeyword('');
  };

  const handleAddIngredient = () => {
    const qty = Number(materialQty);
    if (!selectedMaterialId || !Number.isFinite(qty) || qty <= 0) {
      s.showToast?.('Chọn nguyên liệu và nhập số lượng lớn hơn 0!', 'error');
      return;
    }

    const mat = materials.find(
      (m) => String(m.id) === String(selectedMaterialId)
    );
    if (!mat) return;

    setForm((prev) => {
      const current = Array.isArray(prev.ingredients) ? prev.ingredients : [];
      const existingIndex = current.findIndex(
        (item) => String(item.materialId) === String(mat.id)
      );

      if (existingIndex >= 0) {
        const updated = [...current];
        updated[existingIndex] = {
          ...updated[existingIndex],
          qty: Number(updated[existingIndex].qty || 0) + qty,
        };
        return { ...prev, ingredients: updated };
      }

      return {
        ...prev,
        ingredients: [
          ...current,
          {
            materialId: mat.id,
            materialName: mat.name,
            unit: mat.unit || '',
            qty,
          },
        ],
      };
    });

    setSelectedMaterialId('');
    setMaterialQty(1);
  };

  const handleRemoveIngredient = (materialId) => {
    setForm((prev) => ({
      ...prev,
      ingredients: (prev.ingredients || []).filter(
        (item) => String(item.materialId) !== String(materialId)
      ),
    }));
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
      ingredients: Array.isArray(form.ingredients) ? form.ingredients : [],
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

  return (
    <>
      <div
        className="fixed inset-0 z-[100] flex items-end justify-center overflow-hidden bg-slate-950/60 backdrop-blur-[1px] sm:items-center sm:p-3"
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
          className="flex h-[95dvh] w-full min-w-0 max-w-5xl flex-col overflow-hidden rounded-t-2xl bg-slate-50 shadow-2xl sm:h-[92dvh] sm:rounded-2xl"
          style={{
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          {/* HEADER */}
          <header className="flex shrink-0 items-center justify-between gap-2.5 border-b border-slate-200/80 bg-white px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                <Package size={17} />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-[15px] font-bold leading-tight text-slate-900">
                  Quản lý thực đơn
                </h2>
                <p className="truncate text-[11px] text-slate-400">
                  Nhóm thực đơn, định mức nguyên liệu &amp; danh sách sản phẩm POS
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
          <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overflow-x-hidden p-2.5 sm:p-3">

            {/* NHÓM THỰC ĐƠN */}
            <section className="shrink-0 min-w-0 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200/70">
              {showCategoryForm && (
                <form
                  onSubmit={handleAddCategory}
                  className="mb-1.5 flex items-center gap-1.5 rounded-lg bg-blue-50/80 p-1.5 ring-1 ring-blue-200"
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

              <div className="flex min-w-0 items-center gap-1.5">
                <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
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
                          <span className="max-w-[160px] truncate">
                            {categoryName}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteCategory(categoryName);
                            }}
                            disabled={deleting}
                            className="flex h-5 w-5 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      );
                    })
                  ) : (
                    <span className="text-xs text-slate-400">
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
                  className="flex h-7 shrink-0 items-center gap-1 rounded-lg bg-[#1766b1] px-2.5 text-xs font-bold text-white"
                >
                  <Plus size={13} />
                  {showCategoryForm ? 'Đóng' : 'Thêm nhóm'}
                </button>
              </div>
            </section>

            {/* FORM VÀ DANH SÁCH */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 lg:flex-row lg:items-stretch">

              {/* FORM SẢN PHẨM */}
              <form
                onSubmit={handleSave}
                className="flex min-h-0 w-full min-w-0 flex-col justify-between gap-2.5 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70 lg:w-[400px] lg:shrink-0 xl:w-[430px]"
              >
                <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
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
                  <div className="flex min-w-0 items-center gap-2.5">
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
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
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

                  {/* ĐỊNH MỨC NGUYÊN LIỆU */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                        <Layers size={13} className="text-[#1766b1]" />
                        Định mức nguyên liệu / 1 món
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {(form.ingredients || []).length} mục
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <select
                        value={selectedMaterialId}
                        onChange={(e) => setSelectedMaterialId(e.target.value)}
                        className="h-8 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none focus:border-[#1766b1]"
                      >
                        <option value="">Chọn nguyên liệu</option>
                        {materials.map((mat) => (
                          <option key={mat.id} value={mat.id}>
                            {mat.name} {mat.unit ? `(${mat.unit})` : ''}
                          </option>
                        ))}
                      </select>

                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={materialQty}
                        onChange={(e) => setMaterialQty(e.target.value)}
                        aria-label="Số lượng nguyên liệu"
                        className="h-8 w-16 rounded-lg border border-slate-200 bg-white px-1.5 text-right text-xs font-bold text-slate-800 outline-none focus:border-[#1766b1]"
                      />

                      <button
                        type="button"
                        onClick={handleAddIngredient}
                        className="h-8 shrink-0 rounded-lg bg-[#1766b1] px-2.5 text-xs font-bold text-white hover:bg-[#12518e]"
                      >
                        Thêm
                      </button>
                    </div>

                    {(form.ingredients || []).length > 0 && (
                      <ul className="mt-1.5 space-y-1">
                        {form.ingredients.map((ing) => (
                          <li
                            key={ing.materialId}
                            className="flex items-center justify-between rounded-md border border-slate-200/80 bg-white px-2 py-1 text-xs"
                          >
                            <span className="truncate text-slate-700">
                              {ing.materialName}:{' '}
                              <b className="text-slate-900">
                                {ing.qty} {ing.unit}
                              </b>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveIngredient(ing.materialId)}
                              aria-label="Xóa nguyên liệu"
                              className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <X size={12} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* BIỂU TƯỢNG / ẢNH */}
                  <section className="min-w-0">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className={`${labelClass} normal-case`}>
                        Biểu tượng / Ảnh
                      </span>

                      <span className="max-w-[140px] truncate text-[11px] font-semibold text-[#1766b1]">
                        {resolveAssetImage(form.image)
                          ? 'Ảnh sản phẩm'
                          : `Đang chọn: ${form.image || '☕'}`}
                      </span>
                    </div>

                    <div className="mb-2 flex items-center gap-2 rounded-lg bg-slate-50 p-2 ring-1 ring-slate-200/70">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                        <ProductVisual
                          value={form.image}
                          className="h-full w-full p-1 text-xl"
                        />
                      </div>

                      <div className="relative min-w-0 flex-1">
                        <Search
                          size={14}
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          value={imageKeyword}
                          onChange={(e) =>
                            setImageKeyword(e.target.value)
                          }
                          placeholder="Tìm ảnh sản phẩm..."
                          className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 text-xs text-slate-700 outline-none focus:border-[#1766b1]"
                        />
                      </div>
                    </div>

                    <div className="mb-2 rounded-lg border border-slate-200 bg-white p-2">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <ImageIcon
                            size={14}
                            className="text-[#1766b1]"
                          />
                          <span className="text-[11px] font-bold text-slate-600">
                            Ảnh sản phẩm
                          </span>
                        </div>

                        <span className="text-[10px] text-slate-400">
                          {filteredProductImages.length} ảnh
                        </span>
                      </div>

                      <div className="grid max-h-28 grid-cols-5 gap-1.5 overflow-y-auto sm:grid-cols-6">
                        {filteredProductImages.map((item) => {
                          const selected =
                            resolveAssetImage(form.image) === item.src;

                          return (
                            <button
                              key={item.src}
                              type="button"
                              title={item.name}
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  image: item.src,
                                }))
                              }
                              className={`relative aspect-square min-w-0 overflow-hidden rounded-lg border bg-slate-50 p-1 transition ${
                                selected
                                  ? 'border-[#1766b1] bg-blue-50 ring-2 ring-blue-100'
                                  : 'border-slate-200 hover:border-blue-300'
                              }`}
                            >
                              <ProductVisual
                                value={item.src}
                                className="h-full w-full"
                              />

                              {selected && (
                                <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#1766b1] text-white shadow">
                                  <Check size={10} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {!filteredProductImages.length && (
                        <p className="py-3 text-center text-[11px] text-slate-400">
                          Không tìm thấy ảnh.
                        </p>
                      )}
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Tag size={13} className="text-slate-400" />
                          <span className="text-[11px] font-bold text-slate-600">
                            Biểu tượng
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setIsIconExpanded((prev) => !prev)
                          }
                          className="flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#1766b1] ring-1 ring-slate-200 transition hover:bg-blue-50"
                        >
                          {isIconExpanded ? (
                            <>
                              <span>Thu gọn</span>
                              <ChevronUp size={12} />
                            </>
                          ) : (
                            <>
                              <span>Mở rộng</span>
                              <ChevronDown size={12} />
                            </>
                          )}
                        </button>
                      </div>

                      {isIconExpanded && (
                        <div className="mt-2 space-y-1.5">
                          <div className="relative">
                            <Search
                              size={14}
                              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                              value={iconKeyword}
                              onChange={(e) =>
                                setIconKeyword(e.target.value)
                              }
                              placeholder="Tìm biểu tượng..."
                              className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 text-xs text-slate-700 outline-none focus:border-[#1766b1]"
                            />
                          </div>

                          <div className="max-h-36 space-y-2 overflow-y-auto pr-0.5">
                            {filteredIconGroups.map((group) => (
                              <div key={group.id}>
                                <p className="mb-1 text-[10px] font-bold text-slate-500">
                                  {group.label}
                                </p>
                                <div className="grid grid-cols-6 gap-1">
                                  {(group.icons || []).map((icon, idx) => (
                                    <button
                                      key={`${group.id}-${idx}`}
                                      type="button"
                                      onClick={() =>
                                        setForm((prev) => ({
                                          ...prev,
                                          image: icon,
                                        }))
                                      }
                                      className={`flex h-8 items-center justify-center rounded-md border text-lg transition ${
                                        form.image === icon
                                          ? 'border-[#1766b1] bg-blue-50'
                                          : 'border-slate-200 bg-white hover:bg-slate-50'
                                      }`}
                                    >
                                      {icon}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </section>
                </div>

                <button
                  type="submit"
                  disabled={saving || deleting}
                  className="flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#1766b1] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#12518e] active:scale-[0.99] disabled:opacity-50"
                >
                  <Save size={15} />
                  {saving
                    ? 'Đang lưu...'
                    : editingId
                      ? 'Lưu cập nhật'
                      : 'Thêm vào thực đơn'}
                </button>
              </form>

              {/* DANH SÁCH SẢN PHẨM */}
              <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70">
                <div className="relative shrink-0">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Tìm sản phẩm trong thực đơn..."
                    className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-xs font-medium text-slate-800 outline-none focus:border-[#1766b1] focus:bg-white"
                  />
                </div>

                <div className="min-h-0 flex-1 overflow-auto rounded-xl border border-slate-200/80">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-50 text-[11px] font-bold text-slate-500">
                      <tr className="border-b border-slate-200/80">
                        <th className="px-3 py-2.5">Sản phẩm</th>
                        <th className="whitespace-nowrap px-3 py-2.5 text-right">
                          Giá bán
                        </th>
                        <th className="whitespace-nowrap px-3 py-2.5 text-right">
                          Thao tác
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {products.map((product) => {
                        const isEditing = editingId === product.id;
                        const ingCount = (product.ingredients || []).length;

                        return (
                          <tr
                            key={product.id}
                            onClick={() => handleEdit(product)}
                            className={`cursor-pointer transition ${
                              isEditing
                                ? 'bg-blue-50/80'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="px-3 py-2">
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200/70 bg-slate-50">
                                  <ProductVisual
                                    value={product.image}
                                    className="h-full w-full p-1 text-lg"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-bold text-slate-800">
                                    {product.name}
                                  </p>
                                  <p className="truncate text-[11px] text-slate-400">
                                    {product.category}
                                    {ingCount > 0 ? ` • ${ingCount} NL` : ''}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-3 py-2 text-right font-extrabold tabular-nums text-[#1766b1]">
                              {formatVND(product.basePrice)}
                            </td>

                            <td
                              className="whitespace-nowrap px-3 py-2 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                disabled={deleting || saving}
                                onClick={() => handleDelete(product)}
                                title="Xóa sản phẩm"
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}

                      {!products.length && (
                        <tr>
                          <td
                            colSpan="3"
                            className="px-4 py-8 text-center text-xs text-slate-400"
                          >
                            Không có sản phẩm phù hợp.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        title={
          isDeletingCategory
            ? 'Xác nhận xóa nhóm thực đơn'
            : 'Xác nhận xóa sản phẩm'
        }
        description={
          isDeletingCategory
            ? 'Nhóm thực đơn và các sản phẩm thuộc nhóm sẽ bị xóa khỏi hệ thống.'
            : 'Sản phẩm sẽ bị xóa khỏi danh sách thực đơn.'
        }
        itemName={deleteItemName}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </>
  );
}