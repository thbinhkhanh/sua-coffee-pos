
import React, { useState } from 'react';
import { X, Save, FolderPlus } from 'lucide-react';

const EMPTY_PRODUCT = {
  name: '',
  basePrice: '',
  image: '☕',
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

export default function QuickAddCategory({
  s,
  onClose,
}) {
  const [categoryName, setCategoryName] = useState('');
  const [form, setForm] = useState({ ...EMPTY_PRODUCT });
  const [saving, setSaving] = useState(false);

  const iconGroups = s.ICON_BANK || [];

  const hasCategory = categoryName.trim().length > 0;

  // =========================================
  // THÊM NHÓM VÀ SẢN PHẨM
  // =========================================
  const handleAddProduct = async (e) => {
    e.preventDefault();

    if (saving) return;

    const category = categoryName.trim();
    const productName = form.name.trim();

    if (!category) {
      s.showToast('Vui lòng nhập tên nhóm thực đơn!', 'error');
      return;
    }

    if (!productName) {
      s.showToast('Vui lòng nhập tên sản phẩm!', 'error');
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

    setSaving(true);

    try {
      // BƯỚC 1: THÊM NHÓM THỰC ĐƠN
      const categoryResult = await s.handleAddCategory(category);

      if (!categoryResult) {
        return;
      }

      // BƯỚC 2: THÊM SẢN PHẨM VÀO NHÓM VỪA TẠO
      const productResult = await s.handleAddProduct({
        ...form,
        name: productName,
        category,
        basePrice: price,
        image: form.image || '☕',
      });

      if (productResult) {
        onClose();
      }
    } catch (error) {
      console.error('Lỗi thêm nhóm và sản phẩm:', error);
      s.showToast('Không thể thêm nhóm hoặc sản phẩm!', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-3">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              Thêm nhóm - Sản phẩm mới
            </h2>

            <p className="mt-1 text-xs font-medium text-blue-600">
              Nhóm: {categoryName.trim() || 'Chưa nhập tên nhóm'}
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

        {/* FORM */}
        <form
          onSubmit={handleAddProduct}
          className="max-h-[80vh] space-y-4 overflow-y-auto p-5"
        >

          {/* TÊN NHÓM THỰC ĐƠN */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <FolderPlus size={15} className="text-blue-600" />
              Tên nhóm thực đơn mới
            </label>

            <input
              autoFocus
              type="text"
              value={categoryName}
              disabled={saving}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="Ví dụ: Nước ép, Trà trái cây..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />

            <p className="mt-1.5 text-[11px] text-slate-400">
              {hasCategory
                ? 'Đã nhập tên nhóm. Bạn có thể thêm sản phẩm bên dưới.'
                : 'Nhập tên nhóm để mở khóa chức năng thêm sản phẩm.'}
            </p>
          </div>

          {/* ĐƯỜNG PHÂN CÁCH */}
          <div className="border-t border-slate-100 pt-4">
            <p className="mb-4 text-xs font-bold text-slate-700">
              THÔNG TIN SẢN PHẨM
            </p>

            <div className={`space-y-4 transition-opacity ${
              hasCategory ? 'opacity-100' : 'pointer-events-none opacity-40'
            }`}>

              {/* TÊN SẢN PHẨM */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Tên sản phẩm
                </label>

                <input
                  value={form.name}
                  disabled={!hasCategory || saving}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Tên thức uống"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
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
                  disabled={!hasCategory || saving}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      basePrice: formatMoneyInput(e.target.value),
                    }))
                  }
                  placeholder="Ví dụ: 25.000"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />
              </div>

              {/* BIỂU TƯỢNG */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Biểu tượng sản phẩm
                </label>

                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-3xl">
                    {form.image}
                  </span>

                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      Biểu tượng đang chọn
                    </p>

                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Chọn biểu tượng bên dưới
                    </p>
                  </div>
                </div>

                {/* NGÂN HÀNG BIỂU TƯỢNG */}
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
                            disabled={!hasCategory || saving}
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
              </div>
            </div>
          </div>

          {/* NÚT THÊM SẢN PHẨM */}
          <button
            type="submit"
            disabled={
              saving ||
              !hasCategory ||
              !form.name.trim() ||
              form.basePrice === ''
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1766b1] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#123b70] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <Save size={17} />
            {saving ? 'Đang lưu...' : 'Thêm sản phẩm'}
          </button>

        </form>
      </div>
    </div>
  );
}
