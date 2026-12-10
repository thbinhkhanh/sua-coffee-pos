export const createUpdateIngredientHandler = ({
  username,
  ingredients = [],
  saveRecord,
  setIngredients,
  showToast,
}) => {
  return async (ingredientId, changes) => {
    try {
      const oldItem = ingredients.find(
        (item) => item.id === ingredientId
      );

      if (!oldItem) {
        return showToast('Không tìm thấy nguyên liệu!', 'error');
      }

      const updated = {
        ...oldItem,
        ...changes,
        id: ingredientId,
        name: String(
          changes.name ?? oldItem.name
        ).trim(),
        defaultPrice: Math.max(
          0,
          Number(
            changes.defaultPrice ?? oldItem.defaultPrice
          ) || 0
        ),
      };

      if (!updated.name) {
        return showToast('Tên nguyên liệu không được để trống!', 'error');
      }

      if (username) {
        await saveRecord('NGUYENLIEU', updated);
      }

      setIngredients((prev) =>
        prev.map((item) =>
          item.id === ingredientId ? updated : item
        )
      );

      showToast('Đã cập nhật nguyên liệu!');
      return updated;
    } catch (error) {
      console.error('Lỗi cập nhật nguyên liệu:', error);
      showToast('Cập nhật nguyên liệu thất bại!', 'error');
      return null;
    }
  };
};