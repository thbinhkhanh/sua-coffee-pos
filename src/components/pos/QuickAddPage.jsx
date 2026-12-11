import React, { useState } from 'react';
import { X, Save, Image as ImageIcon, Smile } from 'lucide-react';

const EMPTY_PRODUCT = {
  name: '',
  basePrice: '',
  image: '☕',
};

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

const PRODUCT_GALLERY = Object.entries(imageModules)
  .map(([path, src]) => {
    const fileName = path.split('/').pop() || '';
    const baseName = fileName.replace(/\.[^/.]+$/, '');
    const label = baseName
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    return {
      key: path,
      fileName,
      src,
      label: label || fileName,
    };
  })
  .sort((a, b) => a.label.localeCompare(b.label, 'vi'));

const PRODUCT_IMAGE_MAP = PRODUCT_GALLERY.reduce((acc, item) => {
  const lowerPath = item.key.toLowerCase();
  const lowerFile = item.fileName.toLowerCase();
  const lowerBase = item.fileName.replace(/\.[^/.]+$/, '').toLowerCase();

  acc[lowerPath] = item.src;
  acc[lowerFile] = item.src;
  acc[lowerBase] = item.src;
  acc[`/src/assets/images/products/${lowerFile}`] = item.src;
  return acc;
}, {});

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

// =========================================
// ĐỊNH DẠNG TIỀN: 1.000.000
// =========================================
const formatMoneyInput = (value) => {
  const number = String(value).replace(/\D/g, '');

  if (!number) return '';

  return Number(number).toLocaleString('vi-VN');
};

// =========================================
// CHUYỂN CHUỖI TIỀN THÀNH SỐ
// =========================================
const parseMoneyInput = (value) => {
  return Number(String(value).replace(/\./g, ''));
};

// =========================================
// TẠO ID TỪ TÊN SẢN PHẨM
// Ví dụ: Trà sữa -> tra-sua
// =========================================
const createProductId = (value) => {
  return String(value || '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export default function QuickAddPage({
  s,
  category = '',
  onClose,
}) {
  const [form, setForm] = useState({
    ...EMPTY_PRODUCT,
  });

  const [mediaTab, setMediaTab] = useState(
    PRODUCT_GALLERY.length > 0 ? 'images' : 'icons'
  );

  const iconGroups = s.ICON_BANK || [];
  const previewSrc = resolveProductImage(form.image);

  // =========================================
  // THÊM SẢN PHẨM
  // CẬP NHẬT GIAO DIỆN NGAY - FIRESTORE NỀN
  // =========================================
  const handleAddProduct = (e) => {
    e.preventDefault();

    const name = String(form.name || '').trim();

    if (!name) {
      s.showToast('Vui lòng nhập tên sản phẩm!', 'error');
      return;
    }

    if (!category) {
      s.showToast('Chưa xác định nhóm thực đơn!', 'error');
      return;
    }

    const price = parseMoneyInput(form.basePrice);

    if (
      form.basePrice === '' ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      s.showToast('Giá bán không hợp lệ!', 'error');
      return;
    }

    const id = createProductId(name);

    if (!id) {
      s.showToast('Tên sản phẩm không hợp lệ!', 'error');
      return;
    }

    const product = {
      ...form,
      id,
      name,
      category,
      basePrice: price,
      image: form.image || '☕',
      active: true,
    };

    try {
      const result = s.handleAddProduct(product);

      onClose();

      if (result && typeof result.catch === 'function') {
        result.catch((error) => {
          console.error('Lỗi thêm sản phẩm:', error);
        });
      }
    } catch (error) {
      console.error('Lỗi thêm sản phẩm:', error);

      s.showToast('Không thể thêm sản phẩm!', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-3">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              Thêm sản phẩm mới
            </h2>

            <p className="mt-1 text-xs font-medium text-blue-600">
              Nhóm: {category || 'Chưa chọn nhóm'}
            </p>
          </div>

          {/* NÚT ĐÓNG */}
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
            aria-label="Đóng"
          >
            <X size={21} />
          </button>
        </div>

        {/* FORM THÊM SẢN PHẨM */}
        <form
          onSubmit={handleAddProduct}
          className="max-h-[80vh] space-y-4 overflow-y-auto p-5"
        >
          {/* TÊN SẢN PHẨM */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Tên sản phẩm
            </label>

            <input
              autoFocus
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              placeholder="Tên thức uống"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* GIÁ BÁN */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Giá bán cơ bản (VNĐ)
            </label>

            <input
              type="text"
              inputMode="numeric"
              value={form.basePrice}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  basePrice: formatMoneyInput(e.target.value),
                }))
              }
              placeholder="Ví dụ: 25.000"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* HÌNH ẢNH / BIỂU TƯỢNG */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-slate-600">
                Hình ảnh / Biểu tượng sản phẩm
              </label>

              <div className="flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setMediaTab('images')}
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                    mediaTab === 'images'
                      ? 'bg-white text-[#1766b1] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <ImageIcon size={12} />
                  Hình ({PRODUCT_GALLERY.length})
                </button>

                <button
                  type="button"
                  onClick={() => setMediaTab('icons')}
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                    mediaTab === 'icons'
                      ? 'bg-white text-[#1766b1] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Smile size={12} />
                  Biểu tượng
                </button>
              </div>
            </div>

            {/* XEM TRƯỚC */}
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {previewSrc ? (
                  <img
                    src={previewSrc}
                    alt={form.name || 'Xem trước'}
                    className="h-full w-full object-contain p-1"
                  />
                ) : (
                  <span className="text-3xl">{form.image || '☕'}</span>
                )}
              </span>

              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-700">
                  {previewSrc ? 'Ảnh sản phẩm đang chọn' : 'Biểu tượng đang chọn'}
                </p>

                <p className="mt-0.5 truncate text-[11px] text-slate-400">
                  {previewSrc
                    ? form.image
                    : 'Chọn ảnh từ thư viện hoặc biểu tượng bên dưới'}
                </p>
              </div>
            </div>

            {mediaTab === 'images' ? (
              <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200 p-2.5">
                {PRODUCT_GALLERY.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {PRODUCT_GALLERY.map((img) => {
                      const selected =
                        form.image === img.src ||
                        resolveProductImage(form.image) === img.src;

                      return (
                        <button
                          key={img.key}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              image: img.src,
                            }))
                          }
                          title={img.label}
                          className={`group flex flex-col items-center rounded-xl border p-1.5 text-center transition ${
                            selected
                              ? 'border-[#1766b1] bg-blue-50/80 ring-1 ring-[#1766b1]'
                              : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex h-12 w-full items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                            <img
                              src={img.src}
                              alt={img.label}
                              className="h-full w-full object-contain p-0.5"
                              loading="lazy"
                            />
                          </div>

                          <span
                            className={`mt-1 line-clamp-1 w-full text-[10px] font-medium ${
                              selected ? 'font-bold text-[#1766b1]' : 'text-slate-600'
                            }`}
                          >
                            {img.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="py-6 text-center text-xs text-slate-400">
                    Chưa có ảnh trong thư mục{' '}
                    <code className="text-[11px]">/src/assets/images/products/</code>
                  </p>
                )}
              </div>
            ) : (
              <div className="max-h-56 space-y-3 overflow-y-auto rounded-xl border border-slate-200 p-3">
                {iconGroups.map((group) => (
                  <div key={group.id}>
                    <p className="mb-2 text-xs font-bold text-slate-600">
                      {group.label}
                    </p>

                    <div className="grid grid-cols-8 gap-1.5">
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
                              ? 'border-amber-500 bg-amber-50'
                              : 'border-transparent hover:bg-slate-100'
                          }`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {!iconGroups.length && (
                  <p className="py-4 text-center text-xs text-slate-400">
                    Chưa có ngân hàng biểu tượng.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* NÚT LƯU */}
          <button
            type="submit"
            disabled={!category}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1766b1] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#123b70] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={17} />
            Thêm sản phẩm
          </button>
        </form>
      </div>
    </div>
  );
}