
import React from 'react';
import {
  Pencil,
  Power,
  X,
  Save,
  Package,
  TrendingUp,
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

export default function IngredientsTab({
  inventory = [],
  editingIngredientId,
  ingredientForm,
  setIngredientForm,
  onEdit,
  onSave,
  onCancel,
  onDeactivate,
  onAdjust,
  onDelete,
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Danh sách sản phẩm
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {inventory.length} sản phẩm
          </p>
        </div>
        <Package size={18} className="text-[#1766b1]" />
      </div>

      {/* DESKTOP TABLE */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500">
            <tr>
              <th className="px-3 py-3">Sản phẩm</th>
              <th className="px-3 py-3 text-right">Tồn kho</th>
              <th className="px-3 py-3 text-right">Tồn tối thiểu</th>
              <th className="px-3 py-3 text-center">Thao tác</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {inventory.map((item) => {
              const isLow =
                Number(item.quantity) <= Number(item.minStock || 0);
              const isEditing = editingIngredientId === item.id;

              return (
                <tr
                  key={item.id}
                  className={`transition hover:bg-blue-50/30 ${
                    item.active === false ? 'bg-slate-50/70' : ''
                  }`}
                >
                  <td className="min-w-[230px] px-3 py-2.5">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <FormInput
                          autoFocus
                          value={ingredientForm.name}
                          onChange={(e) =>
                            setIngredientForm((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          placeholder="Tên sản phẩm"
                        />
                        <FormInput
                          value={ingredientForm.unit}
                          onChange={(e) =>
                            setIngredientForm((prev) => ({
                              ...prev,
                              unit: e.target.value,
                            }))
                          }
                          placeholder="Đơn vị"
                          className="w-24 shrink-0"
                        />
                      </div>
                    ) : (
                      <>
                        <p className={`font-semibold ${
                          item.active === false
                            ? 'text-slate-400'
                            : 'text-slate-800'
                        }`}>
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
                      </>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5 text-right">
                    <span className={`font-bold ${
                      isLow ? 'text-rose-600' : 'text-emerald-700'
                    }`}>
                      {item.quantity} {item.unit}
                    </span>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      Nhập {item.imported} · Trả {item.returned}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5 text-right">
                    {isEditing ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <FormInput
                          type="number"
                          min="0"
                          value={ingredientForm.minStock}
                          onChange={(e) =>
                            setIngredientForm((prev) => ({
                              ...prev,
                              minStock: e.target.value,
                            }))
                          }
                          className="w-20 text-right"
                        />
                        <span className="text-xs text-slate-500">
                          {ingredientForm.unit}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm font-medium text-slate-600">
                        {item.minStock ?? 0} {item.unit}
                      </span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-2 py-2.5">
                    <ActionButtons
                      item={item}
                      isEditing={isEditing}
                      onEdit={onEdit}
                      onSave={onSave}
                      onCancel={onCancel}
                      onDeactivate={onDeactivate}
                      onAdjust={onAdjust}
                      onDelete={onDelete}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MOBILE CARDS */}
      <div className="space-y-2 p-2 sm:hidden">
        {inventory.map((item) => {
          const isLow =
            Number(item.quantity) <= Number(item.minStock || 0);
          const isEditing = editingIngredientId === item.id;

          return (
            <div
              key={item.id}
              className={`rounded-xl border border-slate-200 p-3 ${
                item.active === false ? 'bg-slate-50/70' : 'bg-white'
              }`}
            >
              {/* SẢN PHẨM */}
              <div className="border-b border-slate-100 pb-2.5">
                <p className="mb-1.5 text-[11px] font-semibold text-slate-400">
                  Sản phẩm
                </p>

                {isEditing ? (
                  <div className="flex flex-col gap-2">
                    <FormInput
                      autoFocus
                      value={ingredientForm.name}
                      onChange={(e) =>
                        setIngredientForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="Tên sản phẩm"
                    />
                    <FormInput
                      value={ingredientForm.unit}
                      onChange={(e) =>
                        setIngredientForm((prev) => ({
                          ...prev,
                          unit: e.target.value,
                        }))
                      }
                      placeholder="Đơn vị (Chai, Lon...)"
                    />
                  </div>
                ) : (
                  <>
                    <p className={`font-semibold ${
                      item.active === false
                        ? 'text-slate-400'
                        : 'text-slate-800'
                    }`}>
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
                  </>
                )}
              </div>

              {/* TỒN KHO */}
              <div className="border-b border-slate-100 py-2.5">
                <p className="mb-1 text-[11px] font-semibold text-slate-400">
                  Tồn kho
                </p>
                <span className={`font-bold ${
                  isLow ? 'text-rose-600' : 'text-emerald-700'
                }`}>
                  {item.quantity} {item.unit}
                </span>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  Nhập {item.imported} · Trả {item.returned}
                </p>
              </div>

              {/* TỒN TỐI THIỂU */}
              <div className="border-b border-slate-100 py-2.5">
                <p className="mb-1.5 text-[11px] font-semibold text-slate-400">
                  Tồn tối thiểu
                </p>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <FormInput
                      type="number"
                      min="0"
                      value={ingredientForm.minStock}
                      onChange={(e) =>
                        setIngredientForm((prev) => ({
                          ...prev,
                          minStock: e.target.value,
                        }))
                      }
                      className="w-28"
                    />
                    <span className="text-xs text-slate-500">
                      {ingredientForm.unit}
                    </span>
                  </div>
                ) : (
                  <span className="font-medium text-slate-600">
                    {item.minStock ?? 0} {item.unit}
                  </span>
                )}
              </div>

              {/* THAO TÁC */}
              <div className="pt-2">
                <p className="mb-1 text-[11px] font-semibold text-slate-400">
                  Thao tác
                </p>
                <div className="flex justify-end">
                  <ActionButtons
                    item={item}
                    isEditing={isEditing}
                    onEdit={onEdit}
                    onSave={onSave}
                    onCancel={onCancel}
                    onDeactivate={onDeactivate}
                    onAdjust={onAdjust}
                    onDelete={onDelete}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!inventory.length && (
        <div className="p-10 text-center">
          <Package size={30} className="mx-auto mb-2 text-slate-300" />
          <p className="text-sm text-slate-400">
            Chưa có sản phẩm.
          </p>
        </div>
      )}
    </div>
  );
}

function ActionButtons({
  item,
  isEditing,
  onEdit,
  onSave,
  onCancel,
  onDeactivate,
  onAdjust,
  onDelete,
}) {
  return (
    <div className="flex items-center justify-center gap-0.5">
      {isEditing ? (
        <>
          <button
            type="button"
            onClick={() => onSave(item.id)}
            title="Lưu thay đổi"
            className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50"
          >
            <Save size={16} />
          </button>
          <button
            type="button"
            onClick={onCancel}
            title="Hủy chỉnh sửa"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={16} />
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => onEdit(item)}
            title="Sửa sản phẩm"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-[#1766b1]"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => onAdjust(item)}
            title="Điều chỉnh tồn kho"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-[#1766b1]"
          >
            <TrendingUp size={16} />
          </button>
          <button
            type="button"
            onClick={() => onDeactivate(item)}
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
            onClick={() => onDelete(item)}
            title="Xóa sản phẩm"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 size={15} />
          </button>
        </>
      )}
    </div>
  );
}
