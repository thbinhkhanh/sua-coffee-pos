
import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Power,
  X,
  Save,
  Package,
  Truck,
  ClipboardList,
  Warehouse,
  AlertTriangle,
  Phone,
  MapPin,
  FileText,
  TrendingUp,
  TrendingDown,
  Trash2,
} from 'lucide-react';

const EMPTY_INGREDIENT = {
  name: '',
  unit: 'kg',
  minStock: 0,
};

const EMPTY_SUPPLIER = {
  name: '',
  phone: '',
  address: '',
  note: '',
};

function FormLabel({ children }) {
  return (
    <label className="mb-1.5 block text-xs font-semibold text-slate-600">
      {children}
    </label>
  );
}

function FormInput({ className = '', ...props }) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100 ${className}`}
    />
  );
}

function FormTextarea({ className = '', ...props }) {
  return (
    <textarea
      {...props}
      className={`w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100 ${className}`}
    />
  );
}

export default function IngredientManager({ s, onClose }) {
  const [tab, setTab] = useState('ingredients');

  const [ingredientForm, setIngredientForm] = useState(EMPTY_INGREDIENT);
  const [editingIngredientId, setEditingIngredientId] = useState(null);

  const [supplierForm, setSupplierForm] = useState(EMPTY_SUPPLIER);
  const [editingSupplierId, setEditingSupplierId] = useState(null);

  const [adjustingIngredient, setAdjustingIngredient] = useState(null);
  const [adjustmentQty, setAdjustmentQty] = useState('');
  const [adjustmentType, setAdjustmentType] = useState('increase');
  const [adjustmentReason, setAdjustmentReason] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);

  const inventory = s.inventory || [];
  const suppliers = s.suppliers || [];
  const stockAdjustments = s.stockAdjustments || [];

  const resetIngredient = () => {
    setIngredientForm(EMPTY_INGREDIENT);
    setEditingIngredientId(null);
  };

  const resetSupplier = () => {
    setSupplierForm(EMPTY_SUPPLIER);
    setEditingSupplierId(null);
  };

  // ==========================================
  // THÊM / SỬA NGUYÊN LIỆU
  // ==========================================
  const handleSaveIngredient = async (e) => {
    e.preventDefault();

    if (!ingredientForm.name.trim()) {
      s.showToast('Vui lòng nhập tên nguyên liệu!', 'error');
      return;
    }

    const ingredientData = {
      name: ingredientForm.name.trim(),
      unit: ingredientForm.unit || 'kg',
      minStock: Number(ingredientForm.minStock) || 0,
    };

    if (editingIngredientId) {
      // Chỉ cập nhật các trường trên form.
      // Không ghi đè defaultPrice đang lưu trong Firestore.
      const result = await s.handleUpdateIngredient(
        editingIngredientId,
        ingredientData
      );

      if (result) resetIngredient();
    } else {
      // Giữ defaultPrice = 0 cho nguyên liệu mới
      // để tương thích với cấu trúc dữ liệu hiện tại.
      const result = await s.handleAddIngredient({
        ...ingredientData,
        defaultPrice: 0,
      });

      if (result) resetIngredient();
    }
  };

  const handleEditIngredient = (item) => {
    setEditingIngredientId(item.id);

    setIngredientForm({
      name: item.name || '',
      unit: item.unit || 'kg',
      minStock: item.minStock ?? 0,
    });
  };

  // ==========================================
  // NGỪNG SỬ DỤNG / KÍCH HOẠT NGUYÊN LIỆU
  // ==========================================
  const handleDeactivateIngredient = async (item) => {
    const action =
      item.active === false ? 'kích hoạt lại' : 'ngừng sử dụng';

    if (!window.confirm(`Bạn muốn ${action} nguyên liệu "${item.name}"?`)) {
      return;
    }

    await s.handleUpdateIngredient(item.id, {
      active: item.active === false,
    });

    if (editingIngredientId === item.id) resetIngredient();
  };

  // ==========================================
  // THÊM / SỬA NHÀ CUNG CẤP
  // ==========================================
  const handleSaveSupplier = async (e) => {
    e.preventDefault();

    if (!supplierForm.name.trim()) {
      s.showToast('Vui lòng nhập tên nhà cung cấp!', 'error');
      return;
    }

    if (editingSupplierId) {
      const result = await s.handleUpdateSupplier(
        editingSupplierId,
        supplierForm
      );

      if (result) resetSupplier();
    } else {
      const result = await s.handleAddSupplier(supplierForm);
      if (result) resetSupplier();
    }
  };

  const handleEditSupplier = (supplier) => {
    setEditingSupplierId(supplier.id);

    setSupplierForm({
      name: supplier.name || '',
      phone: supplier.phone || '',
      address: supplier.address || '',
      note: supplier.note || '',
    });
  };

  // ==========================================
  // NGỪNG HỢP TÁC / KÍCH HOẠT NHÀ CUNG CẤP
  // ==========================================
  const handleDeactivateSupplier = async (supplier) => {
    const action =
      supplier.active === false ? 'kích hoạt lại' : 'ngừng sử dụng';

    if (!window.confirm(`Bạn muốn ${action} "${supplier.name}"?`)) {
      return;
    }

    await s.handleUpdateSupplier(supplier.id, {
      active: supplier.active === false,
    });

    if (editingSupplierId === supplier.id) resetSupplier();
  };

  // ==========================================
  // YÊU CẦU XÓA
  // ==========================================
  const requestDelete = (type, item) => {
    setDeleteTarget({ type, item });
  };

  // ==========================================
  // XÁC NHẬN XÓA
  // ==========================================
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    const target = deleteTarget;
    setDeleteTarget(null);

    if (target.type === 'ingredient') {
      if (editingIngredientId === target.item.id) {
        resetIngredient();
      }

      if (typeof s.handleDeleteIngredient === 'function') {
        s.handleDeleteIngredient(target.item.id);
      } else {
        s.showToast('Không tìm thấy hàm xóa nguyên liệu!', 'error');
      }

      return;
    }

    if (target.type === 'supplier') {
      if (editingSupplierId === target.item.id) {
        resetSupplier();
      }

      if (typeof s.handleDeleteSupplier === 'function') {
        s.handleDeleteSupplier(target.item.id);
      } else {
        s.showToast('Không tìm thấy hàm xóa nhà cung cấp!', 'error');
      }
    }
  };

  // ==========================================
  // ĐIỀU CHỈNH TỒN KHO
  // ==========================================
  const handleAdjustment = async (e) => {
    e.preventDefault();

    if (!adjustingIngredient) return;

    const quantity = Number(adjustmentQty);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      s.showToast('Vui lòng nhập số lượng hợp lệ!', 'error');
      return;
    }

    const result = await s.handleStockAdjustment({
      ingredientId: adjustingIngredient.id,
      quantity,
      type: adjustmentType,
      reason: adjustmentReason,
    });

    if (result) {
      setAdjustingIngredient(null);
      setAdjustmentQty('');
      setAdjustmentReason('');
      setAdjustmentType('increase');
    }
  };

  const activeIngredients = inventory.filter(
    (item) => item.active !== false
  );

  const activeSuppliers = suppliers.filter(
    (item) => item.active !== false
  );

  const tabs = [
    {
      id: 'ingredients',
      label: 'Nguyên liệu & tồn kho',
      icon: Package,
      count: activeIngredients.length,
    },
    {
      id: 'suppliers',
      label: 'Nhà cung cấp',
      icon: Truck,
      count: activeSuppliers.length,
    },
    {
      id: 'adjustments',
      label: 'Điều chỉnh kho',
      icon: ClipboardList,
      count: stockAdjustments.length,
    },
  ];

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-2 backdrop-blur-[2px] sm:p-4">
        <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-2xl">

          {/* HEADER */}
          <div className="shrink-0 overflow-hidden bg-white">
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1766b1]">
                  <Warehouse size={21} />
                </div>

                <div className="min-w-0">
                  <h2 className="text-base font-bold text-slate-800 sm:text-lg">
                    Quản lý kho hàng
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Quản lý nguyên liệu, tồn kho và nhà cung cấp
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                title="Đóng"
              >
                <X size={20} />
              </button>
            </div>

            <div className="h-1 bg-gradient-to-r from-[#123b70] via-[#1766b1] to-[#2695d5]" />
          </div>

          {/* TABS */}
          <div className="shrink-0 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-4">
            <div className="flex gap-2 overflow-x-auto">
              {tabs.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                      active
                        ? 'bg-[#1766b1] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-[#1766b1]'
                    }`}
                  >
                    <Icon size={16} />
                    {item.label}

                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-white text-slate-500'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CONTENT */}
          <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">

            {/* NGUYÊN LIỆU */}
            {tab === 'ingredients' && (
              <div className="grid gap-4 lg:grid-cols-5">

                {/* FORM NGUYÊN LIỆU */}
                <form
                  onSubmit={handleSaveIngredient}
                  className="h-fit overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2"
                >
                  <div className="border-b border-slate-100 bg-white px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                        {editingIngredientId ? (
                          <Pencil size={16} />
                        ) : (
                          <Plus size={17} />
                        )}
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-slate-800">
                          {editingIngredientId ? 'Sửa nguyên liệu' : 'Thêm nguyên liệu'}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          Thông tin nguyên liệu trong kho
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 p-4">
                    <div>
                      <FormLabel>Tên nguyên liệu</FormLabel>
                      <FormInput
                        required
                        value={ingredientForm.name}
                        onChange={(e) =>
                          setIngredientForm((p) => ({
                            ...p,
                            name: e.target.value,
                          }))
                        }
                        placeholder="Tên nguyên liệu"
                      />
                    </div>

                    <div>
                      <FormLabel>Đơn vị tính</FormLabel>
                      <FormInput
                        value={ingredientForm.unit}
                        onChange={(e) =>
                          setIngredientForm((p) => ({
                            ...p,
                            unit: e.target.value,
                          }))
                        }
                        placeholder="kg, chai, thùng..."
                      />
                    </div>

                    <div>
                      <FormLabel>Mức tồn kho cảnh báo</FormLabel>
                      <FormInput
                        type="number"
                        min="0"
                        value={ingredientForm.minStock}
                        onChange={(e) =>
                          setIngredientForm((p) => ({
                            ...p,
                            minStock: e.target.value,
                          }))
                        }
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 border-t border-slate-100 bg-slate-50/70 p-3">
                    <button
                      type="submit"
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1766b1] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123b70]"
                    >
                      <Save size={16} />
                      {editingIngredientId ? 'Lưu thay đổi' : 'Thêm nguyên liệu'}
                    </button>

                    {editingIngredientId && (
                      <button
                        type="button"
                        onClick={resetIngredient}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                      >
                        Hủy
                      </button>
                    )}
                  </div>
                </form>

                {/* DANH SÁCH NGUYÊN LIỆU */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-3">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        Danh sách nguyên liệu
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {inventory.length} nguyên liệu
                      </p>
                    </div>

                    <Package size={18} className="text-[#1766b1]" />
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[420px] text-left text-sm">
                      <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500">
                        <tr>
                          <th className="px-3 py-3">Nguyên liệu</th>
                          <th className="whitespace-nowrap px-3 py-3 text-right">
                            Tồn kho
                          </th>
                          <th className="px-3 py-3 text-right">Thao tác</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {inventory.map((item) => {
                          const isLow =
                            Number(item.quantity) <= Number(item.minStock || 0);

                          return (
                            <tr
                              key={item.id}
                              className={`transition hover:bg-blue-50/30 ${
                                item.active === false ? 'bg-slate-50/70' : ''
                              }`}
                            >
                              <td className="min-w-36 px-3 py-3">
                                <p
                                  className={`font-semibold ${
                                    item.active === false
                                      ? 'text-slate-400'
                                      : 'text-slate-800'
                                  }`}
                                >
                                  {item.name}
                                </p>

                                <p className="mt-0.5 text-[11px] text-slate-400">
                                  {item.unit}
                                </p>

                                {item.active === false && (
                                  <span className="mt-1 inline-block rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600">
                                    Ngừng sử dụng
                                  </span>
                                )}
                              </td>

                              <td className="whitespace-nowrap px-3 py-3 text-right">
                                <span
                                  className={`font-bold ${
                                    isLow ? 'text-rose-600' : 'text-emerald-700'
                                  }`}
                                >
                                  {item.quantity} {item.unit}
                                </span>

                                <p className="mt-0.5 text-[10px] text-slate-400">
                                  Nhập {item.imported} · Trả {item.returned}
                                </p>
                              </td>

                              <td className="whitespace-nowrap px-3 py-3 text-right">
                                <div className="flex items-center justify-end gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => handleEditIngredient(item)}
                                    title="Sửa"
                                    className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-[#1766b1]"
                                  >
                                    <Pencil size={15} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => setAdjustingIngredient(item)}
                                    title="Điều chỉnh tồn kho"
                                    className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-[#1766b1]"
                                  >
                                    <Plus size={16} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDeactivateIngredient(item)}
                                    title="Ngừng sử dụng / kích hoạt lại"
                                    className={`rounded-lg p-2 transition ${
                                      item.active === false
                                        ? 'text-emerald-600 hover:bg-emerald-50'
                                        : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                                    }`}
                                  >
                                    <Power size={15} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => requestDelete('ingredient', item)}
                                    title="Xóa nguyên liệu"
                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}

                        {!inventory.length && (
                          <tr>
                            <td colSpan="3" className="p-10 text-center">
                              <Package
                                size={30}
                                className="mx-auto mb-2 text-slate-300"
                              />
                              <p className="text-sm text-slate-400">
                                Chưa có nguyên liệu.
                              </p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* NHÀ CUNG CẤP */}
            {tab === 'suppliers' && (
              <div className="grid gap-4 lg:grid-cols-5">

                <form
                  onSubmit={handleSaveSupplier}
                  className="h-fit overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2"
                >
                  <div className="border-b border-slate-100 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                        {editingSupplierId ? (
                          <Pencil size={16} />
                        ) : (
                          <Plus size={17} />
                        )}
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-slate-800">
                          {editingSupplierId ? 'Sửa nhà cung cấp' : 'Thêm nhà cung cấp'}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          Thông tin liên hệ đại lý
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 p-4">
                    <div>
                      <FormLabel>Tên nhà cung cấp</FormLabel>
                      <FormInput
                        required
                        value={supplierForm.name}
                        onChange={(e) =>
                          setSupplierForm((p) => ({
                            ...p,
                            name: e.target.value,
                          }))
                        }
                        placeholder="Tên nhà cung cấp"
                      />
                    </div>

                    <div>
                      <FormLabel>Số điện thoại</FormLabel>
                      <FormInput
                        value={supplierForm.phone}
                        onChange={(e) =>
                          setSupplierForm((p) => ({
                            ...p,
                            phone: e.target.value,
                          }))
                        }
                        placeholder="Số điện thoại"
                      />
                    </div>

                    <div>
                      <FormLabel>Địa chỉ</FormLabel>
                      <FormInput
                        value={supplierForm.address}
                        onChange={(e) =>
                          setSupplierForm((p) => ({
                            ...p,
                            address: e.target.value,
                          }))
                        }
                        placeholder="Địa chỉ nhà cung cấp"
                      />
                    </div>

                    <div>
                      <FormLabel>Ghi chú</FormLabel>
                      <FormTextarea
                        value={supplierForm.note}
                        onChange={(e) =>
                          setSupplierForm((p) => ({
                            ...p,
                            note: e.target.value,
                          }))
                        }
                        placeholder="Thông tin bổ sung..."
                        rows="3"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 border-t border-slate-100 bg-slate-50/70 p-3">
                    <button
                      type="submit"
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1766b1] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123b70]"
                    >
                      <Save size={16} />
                      {editingSupplierId ? 'Lưu thay đổi' : 'Thêm nhà cung cấp'}
                    </button>

                    {editingSupplierId && (
                      <button
                        type="button"
                        onClick={resetSupplier}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                      >
                        Hủy
                      </button>
                    )}
                  </div>
                </form>

                {/* DANH SÁCH NHÀ CUNG CẤP */}
                <div className="space-y-2 lg:col-span-3">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        Danh sách nhà cung cấp
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {suppliers.length} nhà cung cấp
                      </p>
                    </div>

                    <Truck size={19} className="text-[#1766b1]" />
                  </div>

                  {suppliers.map((supplier) => (
                    <div
                      key={supplier.id}
                      className={`rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-blue-200 ${
                        supplier.active === false ? 'opacity-70' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1766b1]">
                            <Truck size={19} />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-bold text-slate-800">
                                {supplier.name}
                              </p>

                              {supplier.active === false && (
                                <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
                                  Ngừng hợp tác
                                </span>
                              )}
                            </div>

                            <div className="mt-1.5 space-y-1">
                              {supplier.phone && (
                                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                                  <Phone size={12} />
                                  {supplier.phone}
                                </p>
                              )}

                              {supplier.address && (
                                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                                  <MapPin size={12} />
                                  {supplier.address}
                                </p>
                              )}

                              {supplier.note && (
                                <p className="flex items-start gap-1.5 text-xs text-slate-400">
                                  <FileText size={12} className="mt-0.5 shrink-0" />
                                  {supplier.note}
                                </p>
                              )}

                              {!supplier.phone && !supplier.address && !supplier.note && (
                                <p className="text-xs text-slate-400">
                                  Chưa có thông tin liên hệ
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => handleEditSupplier(supplier)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-[#1766b1]"
                            title="Sửa nhà cung cấp"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeactivateSupplier(supplier)}
                            className={`rounded-lg p-2 transition ${
                              supplier.active === false
                                ? 'text-emerald-600 hover:bg-emerald-50'
                                : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                            }`}
                            title="Ngừng hợp tác / kích hoạt lại"
                          >
                            <Power size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => requestDelete('supplier', supplier)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Xóa nhà cung cấp"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {!suppliers.length && (
                    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                      <Truck
                        size={30}
                        className="mx-auto mb-2 text-slate-300"
                      />
                      <p className="text-sm text-slate-400">
                        Chưa có nhà cung cấp.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ĐIỀU CHỈNH KHO */}
            {tab === 'adjustments' && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      Lịch sử điều chỉnh tồn kho
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Theo dõi các lần tăng hoặc giảm số lượng nguyên liệu
                    </p>
                  </div>

                  <ClipboardList size={19} className="text-[#1766b1]" />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Ngày</th>
                        <th className="px-4 py-3">Nguyên liệu</th>
                        <th className="px-4 py-3">Loại điều chỉnh</th>
                        <th className="px-4 py-3 text-right">Số lượng</th>
                        <th className="px-4 py-3">Lý do</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {stockAdjustments.map((record) => {
                        const ingredient = inventory.find(
                          (item) => item.id === record.ingredientId
                        );

                        const isDecrease = record.type === 'decrease';

                        return (
                          <tr
                            key={record.id}
                            className="transition hover:bg-blue-50/30"
                          >
                            <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                              {record.date}
                            </td>

                            <td className="px-4 py-3 font-semibold text-slate-700">
                              {ingredient?.name || record.ingredientId}
                            </td>

                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${
                                  isDecrease
                                    ? 'bg-rose-50 text-rose-600'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {isDecrease ? (
                                  <TrendingDown size={13} />
                                ) : (
                                  <TrendingUp size={13} />
                                )}
                                {isDecrease ? 'Giảm tồn' : 'Tăng tồn'}
                              </span>
                            </td>

                            <td
                              className={`whitespace-nowrap px-4 py-3 text-right font-bold ${
                                isDecrease ? 'text-rose-600' : 'text-emerald-700'
                              }`}
                            >
                              {isDecrease ? '-' : '+'}{record.quantity}
                            </td>

                            <td className="px-4 py-3 text-slate-500">
                              {record.reason}
                            </td>
                          </tr>
                        );
                      })}

                      {!stockAdjustments.length && (
                        <tr>
                          <td colSpan="5" className="p-10 text-center">
                            <ClipboardList
                              size={30}
                              className="mx-auto mb-2 text-slate-300"
                            />
                            <p className="text-sm text-slate-400">
                              Chưa có lần điều chỉnh kho nào.
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL ĐIỀU CHỈNH TỒN KHO */}
      {adjustingIngredient && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[2px]">
          <form
            onSubmit={handleAdjustment}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#1766b1]">
                  <ClipboardList size={18} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Điều chỉnh tồn kho
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Cập nhật số lượng nguyên liệu
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAdjustingIngredient(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 p-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-400">Nguyên liệu</p>
                <p className="mt-0.5 font-bold text-slate-800">
                  {adjustingIngredient.name}
                </p>

                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2">
                  <span className="text-xs text-slate-500">
                    Tồn hiện tại
                  </span>
                  <span className="text-sm font-bold text-[#1766b1]">
                    {adjustingIngredient.quantity} {adjustingIngredient.unit}
                  </span>
                </div>
              </div>

              <div>
                <FormLabel>Loại điều chỉnh</FormLabel>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustmentType('increase')}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                      adjustmentType === 'increase'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <TrendingUp size={16} />
                    Tăng tồn kho
                  </button>

                  <button
                    type="button"
                    onClick={() => setAdjustmentType('decrease')}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                      adjustmentType === 'decrease'
                        ? 'border-rose-300 bg-rose-50 text-rose-600'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <TrendingDown size={16} />
                    Giảm tồn kho
                  </button>
                </div>
              </div>

              <div>
                <FormLabel>
                  Số lượng ({adjustingIngredient.unit})
                </FormLabel>

                <FormInput
                  type="number"
                  min="0.001"
                  step="0.001"
                  required
                  value={adjustmentQty}
                  onChange={(e) => setAdjustmentQty(e.target.value)}
                  placeholder="Nhập số lượng"
                />
              </div>

              <div>
                <FormLabel>Lý do điều chỉnh</FormLabel>

                <FormTextarea
                  required
                  value={adjustmentReason}
                  onChange={(e) => setAdjustmentReason(e.target.value)}
                  placeholder="Nhập lý do điều chỉnh..."
                  rows="3"
                />
              </div>

              {adjustmentType === 'decrease' && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5">
                  <AlertTriangle
                    size={15}
                    className="mt-0.5 shrink-0 text-amber-600"
                  />
                  <p className="text-xs text-amber-700">
                    Kiểm tra số lượng tồn trước khi xác nhận giảm kho.
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-2 border-t border-slate-100 bg-slate-50/70 p-3">
              <button
                type="button"
                onClick={() => setAdjustingIngredient(null)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Hủy
              </button>

              <button
                type="submit"
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-white transition ${
                  adjustmentType === 'decrease'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-[#1766b1] hover:bg-[#123b70]'
                }`}
              >
                <Save size={16} />
                Xác nhận điều chỉnh
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DIALOG XÁC NHẬN XÓA */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="p-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <Trash2 size={26} />
              </div>

              <h3 className="mt-4 text-base font-bold text-slate-800">
                Xác nhận xóa dữ liệu
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Bạn có chắc chắn muốn xóa{' '}
                {deleteTarget.type === 'ingredient'
                  ? 'nguyên liệu'
                  : 'nhà cung cấp'}{' '}
                này không?
              </p>

              <div className="mt-3 rounded-lg border border-rose-100 bg-rose-50/70 px-3 py-2.5">
                <p className="break-words text-sm font-bold text-rose-700">
                  {deleteTarget.item.name}
                </p>
              </div>

              <p className="mt-3 text-xs text-slate-400">
                Dữ liệu sẽ bị xóa khỏi danh sách và Firestore.
              </p>
            </div>

            <div className="flex gap-2 border-t border-slate-100 bg-slate-50 p-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Hủy
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-rose-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                <Trash2 size={15} />
                Xóa dữ liệu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
