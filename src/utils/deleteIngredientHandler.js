import { doc, deleteDoc } from 'firebase/firestore';

export const createDeleteIngredientHandler = ({
  db,
  username,
  ingredients = [],
  setIngredients,
  showToast,
}) => {
  return async (ingredientId) => {
    if (!username) {
      showToast('Không xác định được tài khoản!', 'error');
      return false;
    }

    const id = String(ingredientId);

    const deletedItem = ingredients.find(
      (item) => String(item.id) === id
    );

    if (!deletedItem) {
      showToast('Không tìm thấy nguyên liệu cần xóa!', 'error');
      return false;
    }

    // Cập nhật giao diện ngay lập tức.
    setIngredients((prev) =>
      prev.filter((item) => String(item.id) !== id)
    );

    showToast(`Đã xóa nguyên liệu "${deletedItem.name}"!`);

    // Xóa Firestore ở nền, không chờ giao diện.
    try {
      await deleteDoc(
        doc(db, 'USERS', username, 'NGUYENLIEU', id)
      );

      return true;
    } catch (error) {
      console.error('Lỗi xóa nguyên liệu:', error);

      // Khôi phục dữ liệu nếu xóa Firestore thất bại.
      setIngredients((prev) => {
        const exists = prev.some(
          (item) => String(item.id) === id
        );

        return exists ? prev : [...prev, deletedItem];
      });

      showToast(
        'Xóa nguyên liệu thất bại! Dữ liệu đã được khôi phục.',
        'error'
      );

      return false;
    }
  };
};