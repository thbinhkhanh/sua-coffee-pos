import { doc, deleteDoc } from 'firebase/firestore';

export const createDeleteSupplierHandler = ({
  db,
  username,
  suppliers = [],
  setSuppliers,
  showToast,
}) => {
  return async (supplierId) => {
    if (!username) {
      showToast('Không xác định được tài khoản!', 'error');
      return false;
    }

    const id = String(supplierId);

    const deletedItem = suppliers.find(
      (item) => String(item.id) === id
    );

    if (!deletedItem) {
      showToast('Không tìm thấy nhà cung cấp cần xóa!', 'error');
      return false;
    }

    // Cập nhật giao diện ngay lập tức.
    setSuppliers((prev) =>
      prev.filter((item) => String(item.id) !== id)
    );

    showToast(`Đã xóa nhà cung cấp "${deletedItem.name}"!`);

    // Xóa Firestore ở nền.
    try {
      await deleteDoc(
        doc(db, 'USERS', username, 'NHACUNGCAP', id)
      );

      return true;
    } catch (error) {
      console.error('Lỗi xóa nhà cung cấp:', error);

      // Khôi phục dữ liệu nếu xóa Firestore thất bại.
      setSuppliers((prev) => {
        const exists = prev.some(
          (item) => String(item.id) === id
        );

        return exists ? prev : [...prev, deletedItem];
      });

      showToast(
        'Xóa nhà cung cấp thất bại! Dữ liệu đã được khôi phục.',
        'error'
      );

      return false;
    }
  };
};