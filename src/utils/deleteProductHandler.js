import { doc, deleteDoc } from 'firebase/firestore';

export const createHandleDeleteProduct = ({
  db,
  username,
  menu,
  setMenu,
  setCustomizingProduct,
  showToast,
}) => {
  return async (productId) => {
    if (!username) {
      showToast('Không xác định được tài khoản!', 'error');
      return false;
    }

    const id = String(productId);

    const deletedProduct = menu.find(
      (item) => String(item.id) === id
    );

    if (!deletedProduct) {
      showToast('Không tìm thấy sản phẩm cần xóa!', 'error');
      return false;
    }

    try {
      // XÓA TRỰC TIẾP TÀI LIỆU TRÊN FIRESTORE
      await deleteDoc(
        doc(db, 'USERS', username, 'SANPHAM', id)
      );

      // Chỉ cập nhật giao diện sau khi Firestore xóa thành công.
      setMenu((prev) =>
        prev.filter((item) => String(item.id) !== id)
      );

      // Nếu sản phẩm đang được tùy chỉnh thì đóng tùy chỉnh.
      setCustomizingProduct((prev) =>
        String(prev?.id) === id ? null : prev
      );

      showToast(`Đã xóa vĩnh viễn sản phẩm "${deletedProduct.name}"!`);

      return true;
    } catch (error) {
      console.error('Lỗi xóa sản phẩm khỏi Firestore:', error);

      showToast('Không thể xóa sản phẩm! Vui lòng thử lại.', 'error');

      return false;
    }
  };
};