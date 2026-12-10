export const createUpdateSupplierHandler = ({
  username,
  suppliers = [],
  saveRecord,
  setSuppliers,
  showToast,
}) => {
  return async (supplierId, changes) => {
    try {
      const oldItem = suppliers.find(
        (item) => item.id === supplierId
      );

      if (!oldItem) {
        return showToast('Không tìm thấy nhà cung cấp!', 'error');
      }

      const updated = {
        ...oldItem,
        ...changes,
        id: supplierId,
        name: String(
          changes.name ?? oldItem.name
        ).trim(),
      };

      if (!updated.name) {
        return showToast('Tên nhà cung cấp không được để trống!', 'error');
      }

      if (username) {
        await saveRecord('NHACUNGCAP', updated);
      }

      setSuppliers((prev) =>
        prev.map((item) =>
          item.id === supplierId ? updated : item
        )
      );

      showToast('Đã cập nhật nhà cung cấp!');
      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật nhà cung cấp:', error);
      showToast('Cập nhật nhà cung cấp thất bại!', 'error');
      return null;
    }
  };
};