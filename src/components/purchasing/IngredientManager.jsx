import React, { useState } from 'react';
import {
  X,
  Save,
  Package,
  Truck,
  ClipboardList,
  Warehouse,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Trash2,
} from 'lucide-react';

import IngredientsTab from './IngredientsTab';
import SuppliersTab from './SuppliersTab';
import AdjustmentsTab from './AdjustmentsTab';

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
      className={`w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100 ${className}`}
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

  // Chỉnh sửa nguyên liệu
  const [editingIngredientId, setEditingIngredientId] = useState(null);
  const [ingredientForm, setIngredientForm] = useState({
    name: '',
    unit: 'kg',
    minStock: 0,
  });

  // Chỉnh sửa nhà cung cấp
  const [editingSupplierId, setEditingSupplierId] = useState(null);
  const [supplierForm, setSupplierForm] = useState({
    name: '',
    phone: '',
    address: '',
    note: '',
  });

  // Điều chỉnh tồn kho
  const [adjustingIngredient, setAdjustingIngredient] = useState(null);
  const [adjustmentQty, setAdjustmentQty] = useState('');
  const [adjustmentType, setAdjustmentType] = useState('increase');
  const [adjustmentReason, setAdjustmentReason] = useState('');

  // Xác nhận xóa
  const [deleteTarget, setDeleteTarget] = useState(null);

  const inventory = s.inventory || [];
  const suppliers = s.suppliers || [];
  const stockAdjustments = s.stockAdjustments || [];

  // ==========================================
  // HỦY CHỈNH SỬA
  // ==========================================

  const resetIngredient = () => {
    setIngredientForm({
      name: '',
      unit: 'kg',
      minStock: 0,
    });
    setEditingIngredientId(null);
  };

  const resetSupplier = () => {
    setSupplierForm({
      name: '',
      phone: '',
      address: '',
      note: '',
    });
    setEditingSupplierId(null);
  };

  // ==========================================
  // CHỈNH SỬA NGUYÊN LIỆU
  // ==========================================

  const handleEditIngredient = (item) => {
    resetSupplier();

    setEditingIngredientId(item.id);
    setIngredientForm({
      name: item.name || '',
      unit: item.unit || 'kg',
      minStock: item.minStock ?? 0,
    });
  };

  const handleSaveIngredient = async (id) => {
    const ingredientId = id || editingIngredientId;

    if (!ingredientId) return;

    if (!ingredientForm.name.trim()) {
      s.showToast('Vui lòng nhập tên nguyên liệu!', 'error');
      return;
    }

    try {
      await s.handleUpdateIngredient(ingredientId, {
        name: ingredientForm.name.trim(),
        unit: ingredientForm.unit.trim() || 'kg',
        minStock: Number(ingredientForm.minStock) || 0,
      });

      resetIngredient();
    } catch (error) {
      console.error('Lỗi cập nhật nguyên liệu:', error);
      s.showToast('Không thể cập nhật nguyên liệu!', 'error');
    }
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

    try {
      await s.handleUpdateIngredient(item.id, {
        active: item.active === false,
      });

      if (editingIngredientId === item.id) {
        resetIngredient();
      }
    } catch (error) {
      console.error('Lỗi cập nhật trạng thái nguyên liệu:', error);
      s.showToast('Không thể cập nhật trạng thái nguyên liệu!', 'error');
    }
  };

  // ==========================================
  // CHỈNH SỬA NHÀ CUNG CẤP
  // ==========================================

  const handleEditSupplier = (supplier) => {
    resetIngredient();

    setEditingSupplierId(supplier.id);
    setSupplierForm({
      name: supplier.name || '',
      phone: supplier.phone || '',
      address: supplier.address || '',
      note: supplier.note || '',
    });
  };

  const handleSaveSupplier = async (id) => {
    const supplierId = id || editingSupplierId;

    if (!supplierId) return;

    if (!supplierForm.name.trim()) {
      s.showToast('Vui lòng nhập tên nhà cung cấp!', 'error');
      return;
    }

    try {
      await s.handleUpdateSupplier(supplierId, {
        ...supplierForm,
        name: supplierForm.name.trim(),
      });

      resetSupplier();
    } catch (error) {
      console.error('Lỗi cập nhật nhà cung cấp:', error);
      s.showToast('Không thể cập nhật nhà cung cấp!', 'error');
    }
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

    try {
      await s.handleUpdateSupplier(supplier.id, {
        active: supplier.active === false,
      });

      if (editingSupplierId === supplier.id) {
        resetSupplier();
      }
    } catch (error) {
      console.error('Lỗi cập nhật trạng thái nhà cung cấp:', error);
      s.showToast('Không thể cập nhật trạng thái nhà cung cấp!', 'error');
    }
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

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    const target = deleteTarget;

    try {
      if (target.type === 'ingredient') {
        if (editingIngredientId === target.item.id) {
          resetIngredient();
        }

        if (typeof s.handleDeleteIngredient !== 'function') {
          s.showToast('Không tìm thấy hàm xóa nguyên liệu!', 'error');
          return;
        }

        await s.handleDeleteIngredient(target.item.id);
      } else if (target.type === 'supplier') {
        if (editingSupplierId === target.item.id) {
          resetSupplier();
        }

        if (typeof s.handleDeleteSupplier !== 'function') {
          s.showToast('Không tìm thấy hàm xóa nhà cung cấp!', 'error');
          return;
        }

        await s.handleDeleteSupplier(target.item.id);
      }
    } catch (error) {
      console.error('Lỗi xóa dữ liệu:', error);
      s.showToast('Không thể xóa dữ liệu!', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  // ==========================================
  // ĐIỀU CHỈNH TỒN KHO
  // ==========================================

  const resetAdjustment = () => {
    setAdjustingIngredient(null);
    setAdjustmentQty('');
    setAdjustmentReason('');
    setAdjustmentType('increase');
  };

  const handleAdjustment = async (e) => {
    e.preventDefault();

    if (!adjustingIngredient) return;

    const quantity = Number(adjustmentQty);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      s.showToast('Vui lòng nhập số lượng hợp lệ!', 'error');
      return;
    }

    try {
      await s.handleStockAdjustment({
        ingredientId: adjustingIngredient.id,
        quantity,
        type: adjustmentType,
        reason: adjustmentReason,
      });

      resetAdjustment();
    } catch (error) {
      console.error('Lỗi điều chỉnh tồn kho:', error);
      s.showToast('Không thể điều chỉnh tồn kho!', 'error');
    }
  };

  // ==========================================
  // DỮ LIỆU TAB
  // ==========================================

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
      {/* MODAL QUẢN LÝ KHO */}
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-2 backdrop-blur-[2px] sm:p-4">
        <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-2xl">
          {/* HEADER */}
          <div className="shrink-0 overflow-hidden bg-white">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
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
            {tab === 'ingredients' && (
              <IngredientsTab
                inventory={inventory}
                editingIngredientId={editingIngredientId}
                ingredientForm={ingredientForm}
                setIngredientForm={setIngredientForm}
                onEdit={handleEditIngredient}
                onSave={handleSaveIngredient}
                onCancel={resetIngredient}
                onDeactivate={handleDeactivateIngredient}
                onAdjust={setAdjustingIngredient}
                onDelete={(item) => requestDelete('ingredient', item)}
              />
            )}

            {tab === 'suppliers' && (
              <SuppliersTab
                suppliers={suppliers}
                editingSupplierId={editingSupplierId}
                supplierForm={supplierForm}
                setSupplierForm={setSupplierForm}
                onEdit={handleEditSupplier}
                onSave={handleSaveSupplier}
                onCancel={resetSupplier}
                onDeactivate={handleDeactivateSupplier}
                onDelete={(supplier) =>
                  requestDelete('supplier', supplier)
                }
              />
            )}

            {tab === 'adjustments' && (
              <AdjustmentsTab
                stockAdjustments={stockAdjustments}
                inventory={inventory}
              />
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
                onClick={resetAdjustment}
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
                onClick={resetAdjustment}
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