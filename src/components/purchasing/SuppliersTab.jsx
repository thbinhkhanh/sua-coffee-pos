import React from 'react';
import {
  Pencil,
  Power,
  X,
  Save,
  Truck,
  Phone,
  MapPin,
  FileText,
  Trash2,
} from 'lucide-react';

function FormInput({ className = '', ...props }) {
  return (
    <input
      {...props}
      className={`w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1766b1] focus:ring-2 focus:ring-blue-100 ${className}`}
    />
  );
}

export default function SuppliersTab({
  suppliers,
  editingSupplierId,
  supplierForm,
  setSupplierForm,
  onEdit,
  onSave,
  onCancel,
  onDeactivate,
  onDelete,
}) {
  return (
    <div className="space-y-2">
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

      {suppliers.map((supplier) => {
        const isEditing = editingSupplierId === supplier.id;

        return (
          <div
            key={supplier.id}
            className={`rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-blue-200 ${
              supplier.active === false ? 'opacity-70' : ''
            }`}
          >
            {isEditing ? (
              <div className="flex flex-col gap-2.5">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <FormInput
                    autoFocus
                    value={supplierForm.name}
                    onChange={(e) =>
                      setSupplierForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    placeholder="Tên nhà cung cấp"
                  />

                  <FormInput
                    value={supplierForm.phone}
                    onChange={(e) =>
                      setSupplierForm((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    placeholder="Số điện thoại"
                  />

                  <FormInput
                    value={supplierForm.address}
                    onChange={(e) =>
                      setSupplierForm((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    placeholder="Địa chỉ"
                  />

                  <FormInput
                    value={supplierForm.note}
                    onChange={(e) =>
                      setSupplierForm((prev) => ({
                        ...prev,
                        note: e.target.value,
                      }))
                    }
                    placeholder="Ghi chú"
                  />
                </div>

                <div className="flex justify-end gap-1 border-t border-slate-100 pt-2">
                  <button
                    type="button"
                    onClick={onCancel}
                    title="Hủy chỉnh sửa"
                    className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100"
                  >
                    <X size={15} />
                    Hủy
                  </button>

                  <button
                    type="button"
                    onClick={() => onSave(supplier.id)}
                    className="flex items-center gap-1 rounded-lg bg-[#1766b1] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#123b70]"
                  >
                    <Save size={14} />
                    Lưu
                  </button>
                </div>
              </div>
            ) : (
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

                    <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">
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
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                          <FileText size={12} />
                          {supplier.note}
                        </p>
                      )}

                      {!supplier.phone &&
                        !supplier.address &&
                        !supplier.note && (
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
                    onClick={() => onEdit(supplier)}
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-[#1766b1]"
                    title="Sửa nhà cung cấp"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeactivate(supplier)}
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
                    onClick={() => onDelete(supplier)}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    title="Xóa nhà cung cấp"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {!suppliers.length && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <Truck size={30} className="mx-auto mb-2 text-slate-300" />
          <p className="text-sm text-slate-400">
            Chưa có nhà cung cấp.
          </p>
        </div>
      )}
    </div>
  );
}