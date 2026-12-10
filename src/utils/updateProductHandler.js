import { serverTimestamp } from 'firebase/firestore';

export const createHandleUpdateProduct = ({
  username,
  menu,
  saveRecord,
  setMenu,
  setCustomizingProduct,
  showToast,
}) => {
  return async (productId, changes) => {
    try {
      const oldProduct = menu.find(
        (item) => item.id === productId
      );

      if (!oldProduct) {
        showToast('Không tìm thấy sản phẩm!', 'error');
        return null;
      }

      const updated = {
        ...oldProduct,
        ...changes,
        id: productId,
        name: String(changes.name ?? oldProduct.name).trim(),
        category: String(
          changes.category ?? oldProduct.category ?? 'Khác'
        ).trim(),
        basePrice: Math.max(
          0,
          Number(changes.basePrice ?? oldProduct.basePrice) || 0
        ),
        image: changes.image ?? oldProduct.image ?? '☕',
        updatedAt: serverTimestamp(),
      };

      if (!updated.name) {
        showToast('Tên sản phẩm không được để trống!', 'error');
        return null;
      }

      if (username) {
        await saveRecord('SANPHAM', updated);
      }

      setMenu((prev) =>
        prev.map((item) =>
          item.id === productId ? updated : item
        )
      );

      // Nếu đang mở tùy chỉnh sản phẩm vừa sửa, cập nhật dữ liệu.
      setCustomizingProduct((prev) =>
        prev?.id === productId ? updated : prev
      );

      showToast('Đã cập nhật sản phẩm!');
      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật sản phẩm:', error);
      showToast('Cập nhật sản phẩm thất bại!', 'error');
      return null;
    }
  };
};