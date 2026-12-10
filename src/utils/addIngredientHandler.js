import { serverTimestamp } from 'firebase/firestore';

export const createAddIngredientHandler = ({
  username,
  makeId,
  saveRecord,
  setIngredients,
  showToast,
}) => {
  return async (ingredient) => {
    try {
      const item = {
        ...ingredient,
        id: ingredient.id || makeId('NL'),
        name: String(ingredient.name || '').trim(),
        unit: ingredient.unit || 'kg',
        defaultPrice: Math.max(
          0,
          Number(ingredient.defaultPrice) || 0
        ),
        active: true,
        createdAt: serverTimestamp(),
      };

      if (!item.name) {
        return showToast('Vui lòng nhập tên nguyên liệu!', 'error');
      }

      if (username) {
        await saveRecord('NGUYENLIEU', item);
      }

      setIngredients((prev) => [...prev, item]);
      showToast('Đã thêm nguyên liệu!');
      return item;
    } catch (error) {
      console.error('Lỗi thêm nguyên liệu:', error);
      showToast('Không thể thêm nguyên liệu!', 'error');
      return null;
    }
  };
};