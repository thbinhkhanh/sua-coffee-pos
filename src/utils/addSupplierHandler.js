
import { serverTimestamp } from 'firebase/firestore';

export const createAddSupplierHandler = ({
  username,
  saveRecord,
  setSuppliers,
  setNewPOSupplier,
  showToast,
}) => {
  return async (supplier) => {
    try {
      const name = String(supplier.name || '')
        .trim()
        .replace(/\s+/g, ' ');

      if (!name) {
        showToast(
          'Vui lòng nhập tên nhà cung cấp!',
          'error'
        );
        return null;
      }

      // Tạo ID theo ngày tháng năm và giờ phút giây mili giây
      const now = new Date();

      const pad = (value, length = 2) =>
        String(value).padStart(length, '0');

      const supplierId =
        supplier.id ||
        `NCC-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}${pad(now.getMilliseconds(), 3)}`;

      const item = {
        ...supplier,
        id: supplierId,
        name,
        active: true,
        createdAt: serverTimestamp(),
      };

      // Lưu nhà cung cấp vào Firestore
      if (username) {
        await saveRecord('NHACUNGCAP', item);
      }

      // Cập nhật danh sách nhà cung cấp
      setSuppliers((prev) => [
        ...prev.filter(
          (x) => String(x.id) !== String(supplierId)
        ),
        item,
      ]);

      // Tự động chọn nhà cung cấp vừa thêm
      if (typeof setNewPOSupplier === 'function') {
        setNewPOSupplier(String(supplierId));
      }

      showToast('Đã thêm nhà cung cấp!');

      return item;
    } catch (error) {
      console.error('Lỗi thêm nhà cung cấp:', error);

      showToast(
        'Không thể thêm nhà cung cấp!',
        'error'
      );

      return null;
    }
  };
};
